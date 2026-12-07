import adapter from '@sveltejs/adapter-cloudflare';

export default {
  kit: {
    adapter: adapter(),
    paths: {
      base: '/app'
    }
  }
};