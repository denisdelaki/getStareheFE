import { generate } from 'openapi-typescript-codegen';
import { resolve } from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';
import { openApiConfig } from './openapi.config';

async function run(): Promise<void> {
  const schemaUrl =
    process.env.GETSTAREHE_OPENAPI_SCHEMA_URL ?? openApiConfig.schemaUrl;
  const output = resolve(process.cwd(), openApiConfig.outputDirectory);

  await generate({
    input: schemaUrl,
    output,
    exportCore: true,
    exportServices: true,
    exportModels: true,
    useUnionTypes: true,
  });

  const requestPath = resolve(output, 'core/request.ts');
  const request = await readFile(requestPath, 'utf8');
  const importAnchor = "import type { OpenAPIConfig } from './OpenAPI';";
  const responseAnchor = 'const responseBody = await getResponseBody(response);';
  if (!request.includes(importAnchor) || !request.includes(responseAnchor)) {
    throw new Error('Generated request template changed; permission reporting was not installed.');
  }
  await writeFile(requestPath, request
    .replace(importAnchor, `${importAnchor}\nimport { reportPermissionDenied } from '../../src/lib/permission-notice';`)
    .replace(responseAnchor, `${responseAnchor}
                if (options.method !== 'GET' && options.method !== 'HEAD') {
                    reportPermissionDenied(response.status, responseBody);
                }`));

  console.log(`Generated API client from ${schemaUrl} into ${output}`);
}

run().catch((error: unknown) => {
  console.error(
    'Failed to generate API client. Ensure Django OpenAPI schema is reachable.',
  );
  throw error;
});
