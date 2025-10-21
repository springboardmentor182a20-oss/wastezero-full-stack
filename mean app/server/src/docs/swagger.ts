import swaggerUi from 'swagger-ui-express';
import { Express } from 'express';
import swaggerSpec from './swagger.json';

export default function setupSwagger(app: Express) {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.get('/api/swagger.json', (_req, res) => res.json(swaggerSpec));
}
