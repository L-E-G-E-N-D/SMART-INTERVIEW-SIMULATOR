import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Smart Interview Simulator API',
      version: '1.0.0',
      description: 'Production-grade AI Interview Simulation Platform API Documentation',
      contact: {
        name: 'SIS Team',
        url: 'https://sis.nexus',
      },
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Development server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{
      bearerAuth: [],
    }],
  },
  apis: ['./src/api/routes/*.ts'], // Path to the API docs
};

export const swaggerSpec = swaggerJsdoc(options);
