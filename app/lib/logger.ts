// import fs from 'fs';
// import path from 'path';

class Logger {
  // private logFilePath: string;

  constructor() {
    // const logsDir = path.join(process.cwd(), 'logs');
    // if (!fs.existsSync(logsDir)) {
    //   fs.mkdirSync(logsDir, { recursive: true });
    // }
    //
    // this.logFilePath = path.join(logsDir, 'contacts.log');
  }

  private formatTimestamp(): string {
    return new Date().toLocaleString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  }

  logContactDeletion(contactId: string, contactName: string): void {
    const timestamp = this.formatTimestamp();
    const logMessage = `[${timestamp}] EXCLUSÃO - Contato excluído: ID=${contactId}, Nome="${contactName}"\n`;

    try {
      fs.appendFileSync(this.logFilePath, logMessage, 'utf8');
    } catch (error) {
      console.error('Erro ao escrever no arquivo de log:', error);
    }
  }

  logContactAction(action: string, contactId: string, contactName: string, details?: string): void {
    const timestamp = this.formatTimestamp();
    const detailsText = details ? ` - ${details}` : '';
    const logMessage = `[${timestamp}] ${action.toUpperCase()} - Contato: ID=${contactId}, Nome="${contactName}"${detailsText}\n`;

    try {
      fs.appendFileSync(this.logFilePath, logMessage, 'utf8');
    } catch (error) {
      console.error('Erro ao escrever no arquivo de log:', error);
    }
  }
}

export const logger = new Logger();
