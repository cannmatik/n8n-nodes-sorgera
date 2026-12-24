import type {
  IDataObject,
  IExecuteFunctions,
  IHttpRequestOptions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

const VALIDATOR_ENDPOINTS: Record<string, string> = {
  peppol: '/api/peppol/xml-validator-base64',
  germany: '/api/germany/validator-base64',
  france: '/api/france/validator-base64',
  franceEreporting: '/api/france/e-reporting/validator-base64',
  ksef: '/api/ksef/validator-base64',
};

const CONVERTER_ENDPOINTS: Record<
  string,
  { path: string; defaultMime: string; defaultExt: string; standard?: string }
> = {
  ciiToUbl: {
    path: '/api/peppol/cii-to-ubl',
    defaultMime: 'application/xml',
    defaultExt: 'xml',
  },
  peppolXmlToPdf: {
    path: '/api/universal/xml-to-pdf-base64',
    defaultMime: 'application/pdf',
    defaultExt: 'pdf',
    standard: 'PEPPOL',
  },
  germanyUblToZugferd: {
    path: '/api/universal/xml-to-pdf-base64',
    defaultMime: 'application/pdf',
    defaultExt: 'pdf',
    standard: 'GERMANY',
  },
  franceXmlToFacturx: {
    path: '/api/universal/xml-to-pdf-base64',
    defaultMime: 'application/pdf',
    defaultExt: 'pdf',
    standard: 'FRANCE',
  },
  ksefXmlToPdf: {
    path: '/api/universal/xml-to-pdf-base64',
    defaultMime: 'application/pdf',
    defaultExt: 'pdf',
    standard: 'KSEF',
  },
};

export class Sorgera implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Sorgera E-Invoice',
    name: 'sorgera',
    icon: 'file:sorgera.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
    description:
      'Validate Peppol BIS, 7 PINT rule-packs, ZUGFeRD 2.6, Factur-X 1.10, Spain Facturae 3.2.2 & Veri*Factu, and KSeF FA(3) invoices, convert XML to PDF/A-3B, and search Peppol SMP IDs.',
    defaults: {
      name: 'Sorgera E-Invoice',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'sorgeraApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          { name: 'Validator', value: 'validator' },
          { name: 'Converter', value: 'converter' },
          { name: 'Directory', value: 'directory' },
          { name: 'Account', value: 'account' },
        ],
        default: 'validator',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['validator'] } },
        options: [
          { name: 'Validate Peppol BIS 3.0 / 3.1', value: 'peppol' },
          { name: 'Validate Regional PINT', value: 'pint' },
          { name: 'Validate Germany ZUGFeRD / XRechnung', value: 'germany' },
          { name: 'Validate France Factur-X / CTC', value: 'france' },
          { name: 'Validate France Flux 10 / CDAR', value: 'franceEreporting' },
          { name: 'Validate Poland KSeF FA(3)', value: 'ksef' },
        ],
        default: 'peppol',
      },
      {
        displayName: 'PINT Jurisdiction',
        name: 'jurisdiction',
        type: 'options',
        displayOptions: { show: { resource: ['validator'], operation: ['pint'] } },
        options: [
          { name: 'UAE (PINT AE)', value: 'ae' },
          { name: 'Australia & New Zealand (PINT A-NZ)', value: 'aunz' },
          { name: 'Singapore (PINT SG)', value: 'sg' },
          { name: 'Japan (PINT JP)', value: 'jp' },
          { name: 'Malaysia (PINT MY)', value: 'my' },
          { name: 'Oman (PINT OM)', value: 'om' },
          { name: 'Europe (PINT EU)', value: 'eu' },
        ],
        default: 'ae',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['converter'] } },
        options: [
          { name: 'Peppol / PINT XML to PDF (13 Langs incl. ar-en RTL)', value: 'peppolXmlToPdf' },
          { name: 'Germany UBL to ZUGFeRD 2.6 Hybrid PDF', value: 'germanyUblToZugferd' },
          { name: 'France XML to Factur-X 1.10 Hybrid PDF', value: 'franceXmlToFacturx' },
          { name: 'Poland KSeF FA(3) XML to PDF', value: 'ksefXmlToPdf' },
          { name: 'CII / Factur-X XML to Peppol UBL 2.1', value: 'ciiToUbl' },
        ],
        default: 'peppolXmlToPdf',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['directory'] } },
        options: [{ name: 'Lookup Peppol Participant', value: 'lookupParticipant' }],
        default: 'lookupParticipant',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: { show: { resource: ['account'] } },
        options: [{ name: 'Get Live Credit Rates', value: 'getCreditRates' }],
        default: 'getCreditRates',
      },
      {
        displayName: 'Input Source',
        name: 'inputSource',
        type: 'options',
        displayOptions: { show: { resource: ['validator', 'converter'] } },
        options: [
          { name: 'XML String', value: 'xmlString' },
          { name: 'Binary Property (XML or Hybrid PDF)', value: 'binary' },
        ],
        default: 'xmlString',
      },
      {
        displayName: 'XML Content',
        name: 'xmlContent',
        type: 'string',
        typeOptions: { rows: 6 },
        displayOptions: { show: { resource: ['validator', 'converter'], inputSource: ['xmlString'] } },
        default: '',
        required: true,
      },
      {
        displayName: 'Binary Property Name',
        name: 'binaryPropertyName',
        type: 'string',
        displayOptions: { show: { resource: ['validator', 'converter'], inputSource: ['binary'] } },
        default: 'data',
        required: true,
      },
      {
        displayName: 'Ruleset Version (Optional)',
        name: 'version',
        type: 'string',
        displayOptions: { show: { resource: ['validator'] } },
        default: '',
        description: 'Optional version override (e.g. 2026-05, 2026-11, 1.0.5, 1.4.1).',
      },
      {
        displayName: 'PDF Language',
        name: 'language',
        type: 'string',
        displayOptions: {
          show: {
            resource: ['converter'],
            operation: ['peppolXmlToPdf', 'germanyUblToZugferd', 'franceXmlToFacturx', 'ksefXmlToPdf'],
          },
        },
        default: 'en',
        description: 'Output language code (e.g. en, de, fr, ar, ar-en, pl, nl, it, es, no, sv, da, tr).',
      },
      {
        displayName: 'Output Binary Property',
        name: 'outputBinaryProperty',
        type: 'string',
        displayOptions: { show: { resource: ['converter'] } },
        default: 'data',
      },
      {
        displayName: 'Search Query',
        name: 'query',
        type: 'string',
        displayOptions: { show: { resource: ['directory'], operation: ['lookupParticipant'] } },
        default: '',
        required: true,
        description: 'Company name, scheme:ID (e.g. 0208:0123456789), or Peppol endpoint ID.',
      },
      {
        displayName: 'Country Filter (Optional)',
        name: 'country',
        type: 'string',
        displayOptions: { show: { resource: ['directory'], operation: ['lookupParticipant'] } },
        default: '',
        description: 'Optional 2-letter ISO country code (e.g. BE, DE, FR, AE).',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const credentials = await this.getCredentials('sorgeraApi');
    const baseUrl = String(credentials.baseUrl || 'https://services.sorgera.com').replace(/\/+$/, '');

    for (let i = 0; i < items.length; i++) {
      try {
        const resource = this.getNodeParameter('resource', i) as string;
        const operation = this.getNodeParameter('operation', i) as string;

        if (resource === 'account' && operation === 'getCreditRates') {
          const response = await this.helpers.httpRequestWithAuthentication.call(this, 'sorgeraApi', {
            method: 'GET',
            url: `${baseUrl}/api/credit-rates`,
            json: true,
          });
          returnData.push({ json: response as IDataObject, pairedItem: { item: i } });
          continue;
        }

        if (resource === 'directory' && operation === 'lookupParticipant') {
          const q = this.getNodeParameter('query', i) as string;
          const country = (this.getNodeParameter('country', i, '') as string).trim();
          const qs: IDataObject = { q, limit: 25 };
          if (country) qs.f_country = country.toUpperCase();

          const response = await this.helpers.httpRequestWithAuthentication.call(this, 'sorgeraApi', {
            method: 'GET',
            url: `${baseUrl}/api/peppol/search`,
            qs,
            json: true,
          });
          returnData.push({ json: response as IDataObject, pairedItem: { item: i } });
          continue;
        }

        const inputSource = this.getNodeParameter('inputSource', i) as string;
        let fileBuffer: Buffer;
        let fileName = 'invoice.xml';

        if (inputSource === 'binary') {
          const propName = this.getNodeParameter('binaryPropertyName', i) as string;
          const binaryMeta = this.helpers.assertBinaryData(i, propName);
          fileBuffer = await this.helpers.getBinaryDataBuffer(i, propName);
          fileName = binaryMeta.fileName || fileName;
        } else {
          const xmlText = this.getNodeParameter('xmlContent', i) as string;
          fileBuffer = Buffer.from(xmlText, 'utf8');
        }

        if (resource === 'validator') {
          const endpoint =
            operation === 'pint'
              ? `/api/peppol/pint/${this.getNodeParameter('jurisdiction', i) as string}/base64`
              : VALIDATOR_ENDPOINTS[operation];
          if (!endpoint) {
            throw new NodeOperationError(this.getNode(), `Unsupported validator operation: ${operation}`, {
              itemIndex: i,
            });
          }

          const version = (this.getNodeParameter('version', i, '') as string).trim();
          const body: IDataObject = { fileName };
          if (operation === 'peppol' || operation === 'pint' || operation === 'ksef') {
            body.xml = fileBuffer.toString('utf8');
          } else {
            body.file = fileBuffer.toString('base64');
          }
          if (version) body.version = version;

          const response = await this.helpers.httpRequestWithAuthentication.call(this, 'sorgeraApi', {
            method: 'POST',
            url: `${baseUrl}${endpoint}`,
            body,
            json: true,
          });
          returnData.push({ json: response as IDataObject, pairedItem: { item: i } });
          continue;
        }

        if (resource === 'converter') {
          const cfg = CONVERTER_ENDPOINTS[operation];
          if (!cfg) {
            throw new NodeOperationError(this.getNode(), `Unsupported converter operation: ${operation}`, {
              itemIndex: i,
            });
          }

          const outputBinaryProperty = this.getNodeParameter('outputBinaryProperty', i) as string;
          const language = this.getNodeParameter('language', i, 'en') as string;
          const options: IHttpRequestOptions = {
            method: 'POST',
            url: `${baseUrl}${cfg.path}`,
            json: true,
          };

          if (operation === 'ciiToUbl') {
            options.encoding = 'arraybuffer';
            options.body = {
              xml: fileBuffer.toString('utf8'),
              targetProfile: 'peppol',
            };
          } else {
            options.body = {
              xmlBase64: fileBuffer.toString('base64'),
              sourceFilename: fileName,
              lang: language,
              ...(cfg.standard ? { standard: cfg.standard } : {}),
            };
          }

          const rawResponse = await this.helpers.httpRequestWithAuthentication.call(
            this,
            'sorgeraApi',
            options
          );
          let outBuffer: Buffer;
          if (Buffer.isBuffer(rawResponse)) {
            outBuffer = rawResponse;
          } else if (rawResponse instanceof ArrayBuffer) {
            outBuffer = Buffer.from(rawResponse);
          } else if (
            rawResponse &&
            typeof rawResponse === 'object' &&
            typeof (rawResponse as IDataObject).pdf === 'string'
          ) {
            outBuffer = Buffer.from((rawResponse as IDataObject).pdf as string, 'base64');
          } else {
            throw new NodeOperationError(
              this.getNode(),
              `Unexpected response from ${cfg.path} for operation ${operation}`,
              { itemIndex: i }
            );
          }
          const outName = `${fileName.replace(/\.(xml|pdf)$/i, '')}.${cfg.defaultExt}`;
          const binaryData = await this.helpers.prepareBinaryData(outBuffer, outName, cfg.defaultMime);

          returnData.push({
            json: { success: true, fileName: outName, operation },
            binary: { [outputBinaryProperty]: binaryData },
            pairedItem: { item: i },
          });
        }
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({
            json: { error: (error as Error).message },
            pairedItem: { item: i },
          });
          continue;
        }
        throw error;
      }
    }

    return [returnData];
  }
}
