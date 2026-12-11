import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from 'n8n-workflow';

export class SorgeraApi implements ICredentialType {
  name = 'sorgeraApi';
  displayName = 'Sorgera API';
  documentationUrl = 'https://services.sorgera.com/docs/auth';

  properties: INodeProperties[] = [
    {
      displayName: 'API Token',
      name: 'apiToken',
      type: 'string',
      typeOptions: { password: true },
      default: '',
      required: true,
      description: 'Bearer API token from https://services.sorgera.com/dashboard or /api/auth/token.',
    },
    {
      displayName: 'Base URL',
      name: 'baseUrl',
      type: 'string',
      default: 'https://services.sorgera.com',
      required: true,
      description: 'Sorgera Cloud or On-Premise base URL (without trailing slash).',
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: 'generic',
    properties: {
      headers: {
        Authorization: '=Bearer {{$credentials.apiToken}}',
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: '={{$credentials.baseUrl}}',
      url: '/api/credit-rates',
      method: 'GET',
    },
  };
}
