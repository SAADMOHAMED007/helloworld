export type AuthMode = 'dev' | 'keycloak';

export const environment = {
  production: false,
  clubsUrl: 'http://localhost:5173',
  apiBaseUrl: 'http://localhost:8090/exam-service',
  gatewayBaseUrl: 'http://localhost:8090',

  internshipApiBaseUrl: 'http://localhost:8090/internship-service',

  authMode: 'keycloak' as AuthMode,
  keycloak: {
    url: 'http://localhost:8180',
    realm: 'educonnect',
    clientId: 'educonnect-web'
  }
};
