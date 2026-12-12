const express = require('express');
const multer = require('multer');
const sharp = require('sharp');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25 MB per image
    files: 100,
  },
});

/**
 * Compute 64-bit difference hash (dHash) as a 16-char hex string.
 * Resizes to 9x8 grayscale and compares each pixel to its right neighbor.
 */
async function computeDHash(buffer) {
  const { data } = await sharp(buffer)
    .rotate()
    .resize(9, 8, { fit: 'fill' })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let bits = '';
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const left = data[y * 9 + x];
      const right = data[y * 9 + x + 1];
      bits += left < right ? '1' : '0';
    }
  }

  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    hex += parseInt(bits.slice(i, i + 4), 2).toString(16);
  }
  return hex;
}

/**
 * Compute Hamming distance between two 16-char hex dHashes.
 */
function hammingDistance(hexA, hexB) {
  let dist = 0;
  for (let i = 0; i < hexA.length; i++) {
    const xor = parseInt(hexA[i], 16) ^ parseInt(hexB[i], 16);
    // Count set bits in 4-bit nibble
    dist += ((xor >> 0) & 1) + ((xor >> 1) & 1) + ((xor >> 2) & 1) + ((xor >> 3) & 1);
  }
  return dist;
}

/**
 * Analyze sharpness (Laplacian variance) and exposure on a 256x256 grayscale thumbnail.
 */
async function analyzeQuality(buffer) {
  const size = 256;
  const { data, info } = await sharp(buffer)
    .rotate()
    .resize(size, size, { fit: 'inside', withoutEnlargement: true })
    .grayscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const totalPixels = w * h;

  // Exposure metrics
  let sum = 0;
  let darkPixels = 0;
  let brightPixels = 0;
  for (let i = 0; i < totalPixels; i++) {
    const val = data[i];
    sum += val;
    if (val < 15) darkPixels++;
    if (val > 245) brightPixels++;
  }
  const meanLuminance = sum / totalPixels;
  const shadowPct = (darkPixels / totalPixels) * 100;
  const highlightPct = (brightPixels / totalPixels) * 100;

  // 3x3 Laplacian variance for sharpness/blur
  let lapSum = 0;
  let lapSqSum = 0;
  let count = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const lap =
        data[idx - w] +
        data[idx + w] +
        data[idx - 1] +
        data[idx + 1] -
        4 * data[idx];
      lapSum += lap;
      lapSqSum += lap * lap;
      count++;
    }
  }
  const lapMean = count > 0 ? lapSum / count : 0;
  const lapVariance = count > 0 ? lapSqSum / count - lapMean * lapMean : 0;

  // Normalize sharpness to 0-100 (empirical: <80 blurry, >400 very sharp)
  const sharpnessScore = Math.min(100, Math.max(0, Math.round((lapVariance / 450) * 100)));
  const isBlurry = lapVariance < 85;

  let exposureStatus = 'good';
  if (meanLuminance < 50 || shadowPct > 45) {
    exposureStatus = 'underexposed';
  } else if (meanLuminance > 215 || highlightPct > 35) {
    exposureStatus = 'overexposed';
  }

  // Overall quality score (0-100)
  let qualityScore = sharpnessScore * 0.7 + (exposureStatus === 'good' ? 30 : 10);
  qualityScore = Math.min(100, Math.max(0, Math.round(qualityScore)));

  return {
    sharpnessScore,
    laplacianVariance: Math.round(lapVariance),
    isBlurry,
    meanLuminance: Math.round(meanLuminance),
    shadowPct: Math.round(shadowPct * 10) / 10,
    highlightPct: Math.round(highlightPct * 10) / 10,
    exposureStatus,
    qualityScore,
  };
}

/**
 * POST /api/ai-culling/analyze
 * Accepts multipart form-data with field name "photos" (up to 100 images).
 */
router.post('/analyze', upload.array('photos', 100), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length === 0) {
      return res.status(400).json({ error: 'No photos uploaded. Use field name "photos".' });
    }

    const startTime = Date.now();
    const results = await Promise.all(
      files.map(async (file, index) => {
        const [dHash, quality] = await Promise.all([
          computeDHash(file.buffer),
          analyzeQuality(file.buffer),
        ]);

        let status = 'keep';
        if (quality.isBlurry) {
          status = 'blurry';
        } else if (quality.exposureStatus !== 'good') {
          status = quality.exposureStatus;
        }

        return {
          index,
          filename: file.originalname,
          sizeBytes: file.size,
          dHash,
          ...quality,
          status,
          duplicateOf: null,
          duplicateGroup: null,
        };
      })
    );

    // Group near-duplicates (Hamming distance <= 6)
    const DUPLICATE_THRESHOLD = 6;
    let groupCounter = 1;
    for (let i = 0; i < results.length; i++) {
      if (results[i].duplicateGroup !== null) continue;
      const group = [results[i]];
      for (let j = i + 1; j < results.length; j++) {
        if (results[j].duplicateGroup !== null) continue;
        if (hammingDistance(results[i].dHash, results[j].dHash) <= DUPLICATE_THRESHOLD) {
          group.push(results[j]);
        }
      }
      if (group.length > 1) {
        // Pick the highest qualityScore in the group as primary
        group.sort((a, b) => b.qualityScore - a.qualityScore);
        const primary = group[0];
        const groupId = groupCounter++;
        primary.duplicateGroup = groupId;
        for (let k = 1; k < group.length; k++) {
          group[k].duplicateGroup = groupId;
          group[k].duplicateOf = primary.filename;
          if (group[k].status === 'keep') {
            group[k].status = 'duplicate';
          }
        }
      }
    }

    const summary = {
      total: results.length,
      keep: results.filter((r) => r.status === 'keep').length,
      blurry: results.filter((r) => r.status === 'blurry').length,
      underexposed: results.filter((r) => r.status === 'underexposed').length,
      overexposed: results.filter((r) => r.status === 'overexposed').length,
      duplicate: results.filter((r) => r.status === 'duplicate').length,
      processingMs: Date.now() - startTime,
    };

    return res.json({ summary, results });
  } catch (err) {
    console.error('AI Culling error:', err);
    return res.status(500).json({ error: 'Failed to analyze photos', details: err.message });
  }
});

module.exports = router;
