import app from './app.js';
import { env } from './config/env.js';

app.listen(env.PORT, () => {
  console.log(`Backend berjalan pada http://localhost:${env.PORT}`);
});
