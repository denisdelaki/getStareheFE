export const openApiConfig = {
  schemaUrl:
    process.env.GETSTAREHE_OPENAPI_SCHEMA_URL ??
    'http://127.0.0.1:8000/api/schema/',
  outputDirectory: 'libs/shared/api-client/generated',
};
