import { readFileSync, writeFileSync, unlinkSync, existsSync, statSync } from 'fs';
import { createClientAsync } from 'soap';
import { create, convert } from 'xmlbuilder2';
import { execSync } from 'child_process';

export class ArcaService {
  private webservice = {
    wsaa: {
      cert: process.env.ARCA_WSAA_CERT || 'ghf.crt',
      privatekey: process.env.ARCA_WSAA_PRIVATE_KEY || 'ghf.key',
      password: process.env.ARCA_WSAA_PASSWORD || '',
      prod: 'https://wsaa.afip.gov.ar/ws/services/LoginCms',
      test: 'https://wsaahomo.afip.gov.ar/ws/services/LoginCms'
    },
    wsfe: {
      prod: 'https://servicios1.afip.gov.ar/wsfev1/service.asmx',
      test: 'https://wswhomo.afip.gov.ar/wsfev1/service.asmx'
    },
    test: ((process.env.ARCA_TEST_MODE !== undefined) && (process.env.ARCA_TEST_MODE == 'false')) ? false : true,
    maxattempts: parseInt(process.env.ARCA_FETCH_LIMIT ?? '3')
  };

  private functionAttempts = async (functionAttempt: any): Promise<any> => {
    const maxAttempts = this.webservice.maxattempts;
    let attempts = 0;
    while (attempts < maxAttempts) {
      try {
        return await functionAttempt();
      } catch (error: any) {
        attempts++;
        if (attempts < maxAttempts) await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    return false;
  };

  private checkWsdl = (wsdlFile: string): boolean => {
    try {
      if (!existsSync(wsdlFile)) throw new Error('Archivo Wsdl no encontrado');
      const stats = statSync(wsdlFile);
      const fileDate = stats.mtime;
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      return fileDate < oneYearAgo;
    } catch (error: any) {
      return false;
    }
  };

  private downloadWsdl = async (wsdlFile: string, wsdlUrl: string): Promise<boolean> => {
    return await this.functionAttempts(async () => {
      const response = await fetch(wsdlUrl, { method: 'GET' });
      if (!response.ok) throw new Error('Error al obtener respuesta');
      const file = Buffer.from(await response.arrayBuffer());
      writeFileSync(wsdlFile, file);
      return true;
    });
  };

  private createTra = (service: string, currentDir: string, currentEnviroment: string): boolean => {
    try {
      const currentTime = Math.floor(Date.now() / 1000);
      const generationTime = new Date((currentTime - 60) * 1000).toISOString();
      const expirationTime = new Date((currentTime + 60) * 1000).toISOString();
      const doc = create({ version: '1.0', encoding: 'UTF-8' })
        .ele('loginTicketRequest', { version: '1.0' })
        .ele('header')
        .ele('uniqueId').txt(currentTime.toString()).up()
        .ele('generationTime').txt(generationTime).up()
        .ele('expirationTime').txt(expirationTime).up()
        .up()
        .ele('service').txt(service).up()
        .up();
      writeFileSync(currentDir + 'TRA_' + service + '_' + currentEnviroment + '.xml', doc.end({ prettyPrint: true }));
      return true;
    } catch (error: any) {
      return false;
    }
  };

  private signTra = (service: string, currentDir: string, currentEnviroment: string): string | boolean => {
    try {
      const inputFile = currentDir + 'TRA_' + service + '_' + currentEnviroment + '.xml';
      const outputFile = currentDir + 'TRA_' + service + '_' + currentEnviroment + '.tmp';
      const certFile = currentDir + this.webservice.wsaa.cert;
      const keyFile = currentDir + this.webservice.wsaa.privatekey;
      const password = this.webservice.wsaa.password;
      if (!existsSync(inputFile)) throw new Error('Archivo de entrada no encontrado');
      if (!existsSync(certFile)) throw new Error('Archivo de certificado no encontrado');
      if (!existsSync(keyFile)) throw new Error('Archivo de clave privada no encontrado');
      execSync('openssl cms -sign -in ' + inputFile + ' -out ' + outputFile + ' -signer ' + certFile + ' -inkey ' + keyFile + ' -nodetach -outform DER -nosmimecap' + ((password != '') ? (' -passin pass:' + password) : ''));
      const cms = readFileSync(outputFile, 'base64');
      unlinkSync(outputFile);
      return cms;
    } catch (error: any) {
      return false;
    }
  };

  private getSoapClient = async (service: string, currentDir: string): Promise<any> => {
    return await this.functionAttempts(async () => {
      const currentEnviroment = (this.webservice.test === false) ? 'prod' : 'test';
      const serviceConfig = this.webservice[service as keyof typeof this.webservice];
      const wsdlFile = currentDir + service + '_' + currentEnviroment + '.wsdl';
      if (!this.checkWsdl(wsdlFile) && !(await this.downloadWsdl(wsdlFile, serviceConfig[currentEnviroment as keyof typeof serviceConfig] + '?wsdl'))) throw new Error('Error descargando wsdl');
      const client = await createClientAsync(wsdlFile);
      return client;
    });
  };

  private callWsaa = async (cms: any, currentDir: string): Promise<any> => {
    return await this.functionAttempts(async () => {
      const service = 'wsaa';
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.loginCmsAsync({ in0: cms });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  };

  private getTa = async (service: string, currentDir: string): Promise<any> => {
    return await this.functionAttempts(async () => {
      const currentEnviroment = (this.webservice.test === false) ? 'prod' : 'test';
      const taFile = currentDir + 'TA_' + service + '_' + currentEnviroment + '.xml';
      if (existsSync(taFile)) {
        const taObject = convert(readFileSync(taFile, 'utf8'), { format: 'object' }) as any;
        if ((new Date(taObject.loginTicketResponse.header.expirationTime)) > (new Date())) return taObject;
      }
      if (!this.createTra(service, currentDir, currentEnviroment)) throw new Error('Error creando TRA');
      const cms = this.signTra(service, currentDir, currentEnviroment);
      if (!cms) throw new Error('Error firmando TRA');
      const ta = (await this.callWsaa(cms, currentDir)).loginCmsReturn;
      if (!ta) throw new Error('Error llamando WSAA');
      writeFileSync(taFile, ta);
      return convert(ta, { format: 'object' }) as any;
    });
  };

  // Public methods exposed as MCP tools

  async getPointsOfSale(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FEParamGetPtosVentaAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async getInvoiceTypes(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FEParamGetTiposCbteAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async getConceptTypes(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FEParamGetTiposConceptoAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async getDocumentTypes(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FEParamGetTiposDocAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async getVatTypes(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FEParamGetTiposIvaAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async getCurrencyTypes(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FEParamGetTiposMonedasAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async getOptionalTypes(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FEParamGetTiposOpcionalAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async getTaxTypes(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FEParamGetTiposTributosAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async getExchangeRate(cuit: string, currentDir: string = './', monId: string = 'DOL', currentDate: string = ''): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const dateCurrent = (currentDate != '') ? (new Date(currentDate)) : (new Date());
      const currentYear = dateCurrent.getFullYear().toString();
      const currentMonth = (dateCurrent.getMonth() + 1).toString().padStart(2, '0');
      const currentDay = (dateCurrent.getDate()).toString().padStart(2, '0');
      const result = await client.FEParamGetCotizacionAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        },
        'MonId': monId,
        'FchCotiz': currentYear + currentMonth + currentDay
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async getLastAuthorized(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FECompUltimoAutorizadoAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async consultInvoice(cuit: string, currentDir: string = './'): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FECompConsultarAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        }
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }

  async requestAuthorization(cuit: string, currentDir: string = './', options: any): Promise<any> {
    return await this.functionAttempts(async () => {
      const service = 'wsfe';
      const ta = await this.getTa(service, currentDir);
      if (!ta) throw new Error('Error obteniendo TA');
      const client = await this.getSoapClient(service, currentDir);
      if (!client) throw new Error('Error creando cliente ' + service);
      const result = await client.FECAESolicitarAsync({
        'Auth': {
          'Token': ta.loginTicketResponse.credentials.token,
          'Sign': ta.loginTicketResponse.credentials.sign,
          'Cuit': cuit
        },
        'FeCAEReq': options
      });
      if (result[0].faultcode) throw new Error('Error de SOAP: ' + result[0].faultcode + ' ' + result[0].faultstring);
      return result[0];
    });
  }
}