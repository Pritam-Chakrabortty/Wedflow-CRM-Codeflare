import { ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import {
  provideHttpClient,
  withInterceptors,
  HttpRequest,
  HttpHandlerFn,
} from '@angular/common/http';
import { provideLucideIcons } from '@lucide/angular';
import {
  LucideArrowLeft,
  LucideArrowRight,
  LucideBanknote,
  LucideBell,
  LucideBuilding2,
  LucideCalendarCheck,
  LucideCalendarDays,
  LucideCalendar,
  LucideCamera,
  LucideCheck,
  LucideChevronDown,
  LucideCircle,
  LucideCircleAlert,
  LucideClock,
  LucideContactRound,
  LucideCreditCard,
  LucideDownload,
  LucideEye,
  LucideEyeOff,
  LucideFileText,
  LucideFilm,
  LucideFolderKanban,
  LucideImages,
  LucideInbox,
  LucideInfo,
  LucideLandmark,
  LucideLayers,
  LucideLayoutGrid,
  LucideLayoutTemplate,
  LucideListChecks,
  LucideLoaderCircle,
  LucideLogOut,
  LucideMail,
  LucideMailCheck,
  LucideMenu,
  LucideMessageCircle,
  LucideMessageSquare,
  LucideMessagesSquare,
  LucideMilestone,
  LucidePackage,
  LucidePackageCheck,
  LucidePalmtree,
  LucidePanelLeftClose,
  LucidePencil,
  LucidePenLine,
  LucidePhoneCall,
  LucidePlus,
  LucideReceipt,
  LucideRotateCcw,
  LucideSearch,
  LucideSend,
  LucideShieldCheck,
  LucideSmartphone,
  LucideSparkles,
  LucideTable,
  LucideTrash,
  LucideTrendingDown,
  LucideTrendingUp,
  LucideTruck,
  LucideUserPlus,
  LucideUserRoundSearch,
  LucideUsers,
  LucideWallet,
  LucideWrench,
  LucideX,
  LucideZap,
} from '@lucide/angular';
import { from, switchMap } from 'rxjs';

import { routes } from './app.routes';
import { Auth } from './services/auth';

// Ensures a real backend token exists (silently signs in with the fixed
// credentials when needed) and attaches it to every API request.
const authInterceptor = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const auth = inject(Auth);

  return from(auth.ensureSession()).pipe(
    switchMap(() => {
      const token = auth.getToken();
      if (!token) {
        return next(req);
      }

      return next(
        req.clone({
          setHeaders: { Authorization: `Bearer ${token}` },
        })
      );
    })
  );
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
      })
    ),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideLucideIcons(
      LucideArrowLeft.icon,
      LucideArrowRight.icon,
      LucideBanknote.icon,
      LucideBell.icon,
      LucideBuilding2.icon,
      LucideCalendarCheck.icon,
      LucideCalendarDays.icon,
      LucideCalendar.icon,
      LucideCamera.icon,
      LucideCheck.icon,
      LucideChevronDown.icon,
      LucideCircle.icon,
      LucideCircleAlert.icon,
      LucideClock.icon,
      LucideContactRound.icon,
      LucideCreditCard.icon,
      LucideDownload.icon,
      LucideEye.icon,
      LucideEyeOff.icon,
      LucideFileText.icon,
      LucideFilm.icon,
      LucideFolderKanban.icon,
      LucideImages.icon,
      LucideInbox.icon,
      LucideInfo.icon,
      LucideLandmark.icon,
      LucideLayers.icon,
      LucideLayoutGrid.icon,
      LucideLayoutTemplate.icon,
      LucideListChecks.icon,
      LucideLoaderCircle.icon,
      LucideLogOut.icon,
      LucideMail.icon,
      LucideMailCheck.icon,
      LucideMenu.icon,
      LucideMessageCircle.icon,
      LucideMessageSquare.icon,
      LucideMessagesSquare.icon,
      LucideMilestone.icon,
      LucidePackage.icon,
      LucidePackageCheck.icon,
      LucidePalmtree.icon,
      LucidePanelLeftClose.icon,
      LucidePencil.icon,
      LucidePenLine.icon,
      LucidePhoneCall.icon,
      LucidePlus.icon,
      LucideReceipt.icon,
      LucideRotateCcw.icon,
      LucideSearch.icon,
      LucideSend.icon,
      LucideShieldCheck.icon,
      LucideSmartphone.icon,
      LucideSparkles.icon,
      LucideTable.icon,
      LucideTrash.icon,
      LucideTrendingDown.icon,
      LucideTrendingUp.icon,
      LucideTruck.icon,
      LucideUserPlus.icon,
      LucideUserRoundSearch.icon,
      LucideUsers.icon,
      LucideWallet.icon,
      LucideWrench.icon,
      LucideX.icon,
      LucideZap.icon,
    ),
  ],
};
