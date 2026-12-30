import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { messageErreur } from './api-error';

describe('Erreurs API', () => {
  for (const [status, expected] of [[401, 'Session expirée'], [403, 'droits'], [0, 'injoignable']] as const) {
    it('explique le statut ' + status, () => {
      expect(messageErreur(new HttpErrorResponse({ status }))).toContain(expected);
    });
  }
});
