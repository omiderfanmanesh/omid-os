import { handleBlog } from './blog.mjs';
import { handleChat } from './netlify/functions/chat.mjs';

export default {
    fetch(request, env) {
        const url = new URL(request.url);
        if (url.pathname === '/api/chat') {
            const ip = request.headers.get('cf-connecting-ip') || 'unknown';
            return handleChat(request, { ip }, env);
        }

        if (url.pathname === '/blog' || url.pathname.startsWith('/blog/') || url.pathname.startsWith('/api/blog/')) {
            return handleBlog(request,env).catch(()=>Response.json({error:'Blog service unavailable'},{status:503}));
        }
        return env.ASSETS.fetch(request);
    }
};
