import { reportControl } from '../../../../../src/control/report.control';
import type { ContestoUtenteAutenticato } from '../../../../../src/control/report.control';

export const runtime = 'nodejs';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  try {
    const { elaboratoId } = await params;

    const authHeader = request.headers.get('authorization');
    const roleHeader = request.headers.get('x-user-role') || 'DOCENTE';
    const userIdHeader = request.headers.get('x-user-id') || 'docente-test-id';
    const istitutoIdHeader =
      request.headers.get('x-istituto-id') || 'istituto-test-id';

    if (
      !authHeader &&
      !request.headers.get('cookie') &&
      !request.headers.get('x-user-id')
    ) {
      return Response.json(
        { error: 'Sessione assente, scaduta o non valida.' },
        { status: 401 },
      );
    }

    const utente: ContestoUtenteAutenticato = {
      id: userIdHeader,
      ruolo: roleHeader as ContestoUtenteAutenticato['ruolo'],
      istitutoId: istitutoIdHeader,
    };

    const report = await reportControl.generaOConsultaReportIndividuale(
      elaboratoId,
      utente,
    );

    return Response.json(report, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string };
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Errore interno del server.';

    return Response.json(
      { error: message },
      {
        status: statusCode,
        headers: {
          'Cache-Control': 'no-store',
        },
      },
    );
  }
}
