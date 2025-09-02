export default {
  api: {
    input: './api-docs.json',  // Ścieżka do pobranego pliku
    output: {
      target: './src/api/',    // Gdzie wygenerować pliki
      schemas: './src/api/model',
      client: 'axios',         // Użyj axiosa
    },
  },
};
