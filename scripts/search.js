// ==============================
// OneBlog Hexo Theme - Search Index Generator
// ==============================
// Generates /search.json at build time for client-side search

hexo.extend.generator.register('oneblog_search', function(locals) {
  var postsArray = [];
  locals.posts.sort('-date').each(function(post) {
    postsArray.push({
      title: post.title || '',
      path: post.path || '',
      date: post.date ? post.date.format('YYYY-MM-DD') : '',
      categories: post.categories ? post.categories.map(function(c) { return c.name; }) : [],
      tags: post.tags ? post.tags.map(function(t) { return t.name; }) : [],
      excerpt: post.excerpt ? post.excerpt.trim().replace(/<[^>]*>/g, '') : (post.description || ''),
      content: post.content ? post.content.trim().replace(/<[^>]*>/g, '').substring(0, 300) : ''
    });
  });

  return {
    path: 'search.json',
    data: JSON.stringify({
      posts: postsArray,
      config: {
        title: hexo.config.title || '',
        url: hexo.config.url || ''
      }
    }),
    layout: false
  };
});
