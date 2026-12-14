export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  basePath: process.env.BASE_PATH || '',
  database: {
    dbName: process.env.DB_DATABASE || 'products.sqlite',
  },
});
