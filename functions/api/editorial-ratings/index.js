// Only activated ratings are public. No editor identities or inactive records.
export const onRequestGet = async ({request,env}) => {
  const market = new URL(request.url).searchParams.get('market');
  if (!market || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(market)) return Response.json({error:'Invalid market'},{status:400});
  try {
    const {results} = await env.EDITORIAL_RATINGS_DB.prepare('SELECT listing_id, stars FROM editorial_ratings WHERE market=? AND active=1').bind(market).all();
    const ratings = Object.create(null);
    for (const r of results) if (Number.isInteger(r.stars) && r.stars>=1 && r.stars<=5) ratings[r.listing_id]=r.stars;
    return Response.json({ratings},{headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  } catch { return Response.json({error:'Ratings unavailable'},{status:503,headers:{'Cache-Control':'no-store'}}); }
};
