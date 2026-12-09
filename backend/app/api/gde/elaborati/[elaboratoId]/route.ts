import { NextRequest, NextResponse } from 'next/server';
import { ValutazioneControl } from '../../../../../src/control/valutazione.control';
import { cookies } from 'next/headers';
import { prisma } from '../../../../../src/storage/prisma';

const valutazioneControl = new ValutazioneControl();

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ elaboratoId: string }> },
) {
  try {
    const resolvedParams = await params;
    const elaboratoId = resolvedParams.elaboratoId;

    const cookieStore = await cookies();
    let token = cookieStore.get('token')?.value;

    if (!token) {
      const authHeader = req.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return NextResponse.json(
        { message: 'Token di autenticazione mancante.' },
        { status: 401 },
      );
    }

    const sessione = await prisma.sessioneUtente.findUnique({
      where: { tokenSessione: token },
      include: { account: true },
    });

    if (!sessione || !sessione.attiva || sessione.scadenza < new Date()) {
      return NextResponse.json(
        { message: 'Sessione non valida o scaduta.' },
        { status: 401 },
      );
    }

    const utente = {
      id: sessione.account.id,
      ruolo: sessione.account.ruolo,
      istitutoId: sessione.account.istitutoId,
    };

    const dettaglio = await valutazioneControl.getDettaglioElaborato(
      elaboratoId,
      utente,
    );
    return NextResponse.json(dettaglio, { status: 200 });
  } catch (err: unknown) {
    const error = err as Error & { statusCode?: number };
    const statusCode = error.statusCode || 500;
    return NextResponse.json(
      { message: error.message || 'Errore interno del server.' },
      { status: statusCode },
    );
  }
}
