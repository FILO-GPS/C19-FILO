import { NextRequest, NextResponse } from 'next/server';
import { richiediRuolo, AuthError } from '../../../../src/control/authGuard';
import { gestoreAuleControl } from '../../../../src/control/gestoreAuleControl';
import { RuoloUtente } from '../../../../src/generated/prisma/client';

function getCorsHeaders() {
  return {
    'Access-Control-Allow-Origin': 'http://localhost:3000',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
  };
}

export async function OPTIONS() {
  return NextResponse.json({}, { status: 200, headers: getCorsHeaders() });
}

export async function POST(request: NextRequest) {
  const corsHeaders = getCorsHeaders();
  try {
    const utente = await richiediRuolo(request, [
      RuoloUtente.REFERENTE_ISTITUTO,
    ]);
    if (!utente.istitutoId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Utente referente non associato ad alcun istituto',
        },
        { status: 400, headers: corsHeaders },
      );
    }

    const body = await request.json();
    const { classe, sezione, studenti, docenti } = body || {};

    const risultato = await gestoreAuleControl.creaAula({
      istitutoId: utente.istitutoId,
      classe,
      sezione,
      studenti,
      docenti,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Aula virtuale creata con successo',
        ...risultato,
      },
      { status: 201, headers: corsHeaders },
    );
  } catch (error: unknown) {
    let status = 500;
    let message = 'Errore interno del server';

    if (error instanceof AuthError) {
      status = error.status;
      message = error.message;
    } else if (error instanceof Error) {
      message = error.message;
      if (
        message.includes("già nell'istituto") ||
        message.includes('già') ||
        message.includes('incompatibile') ||
        message.includes('duplicata')
      ) {
        status = 409;
      } else if (
        message.includes('obbligatorio') ||
        message.includes('numero intero') ||
        message.includes('compreso') ||
        message.includes('carattere') ||
        message.includes('almeno') ||
        message.includes('Formato e-mail')
      ) {
        status = 400;
      }
    }

    return NextResponse.json(
      { success: false, message },
      { status, headers: corsHeaders },
    );
  }
}
