export class EpsilonEmailService {
  async inviaEmailPin(destinatario: string, pin: string): Promise<void> {
    console.log(
      `[E-MAIL SERVICE MOCK] Invio PIN temporaneo ${pin} a ${destinatario}`,
    );
  }

  async inviaNotificaAttivazione(destinatario: string): Promise<void> {
    console.log(
      `[E-MAIL SERVICE MOCK] Notifica attivazione account inviata a ${destinatario}`,
    );
  }
}

export const emailService = new EpsilonEmailService();
