import adapter from '@sveltejs/adapter-cloudflare';

export default {
  kit: {
    adapter: adapter(),
	prerender: {
      handleHttpError: 'warn' // or a custom function to ignore specific paths
    }
  }
};