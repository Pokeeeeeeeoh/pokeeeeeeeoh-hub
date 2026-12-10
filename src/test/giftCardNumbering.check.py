import asyncio
from playwright.async_api import async_playwright, expect
from lovable_playwright_defaults import signed_in_context

async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(headless=True)
  context=await signed_in_context(browser,viewport={'width':393,'height':706})
  page=await context.new_page()
  await page.goto('http://localhost:8080/admin/gift-cards',wait_until='domcontentloaded')
  await expect(page.get_by_role('button',name='New gift card',exact=True)).to_be_visible()
  await page.evaluate("async () => { window.cardClient = (await import('/src/integrations/supabase/client.ts')).supabase; }")
  ids=[]
  try:
   result=await page.evaluate('''async () => {
    const sb=window.cardClient;
    const before=await sb.rpc('get_next_gift_card_number');
    if(before.error) throw new Error(before.error.message);
    const row={number:1,value:1,issue_date:'2026-12-10',expires_at:'2027-12-10',notes:'Temporary permanent-number regression check'};
    const results=await Promise.all([sb.from('gift_cards').insert(row).select().single(),sb.from('gift_cards').insert(row).select().single()]);
    if(results.some(r=>r.error)) throw new Error('Cannot create test cards');
    return {before:before.data,cards:results.map(r=>({id:r.data.id,number:r.data.number,token:r.data.access_token}))};
   }''')
   ids.extend(c['id'] for c in result['cards'])
   numbers=sorted(c['number'] for c in result['cards'])
   assert numbers==[result['before'],result['before']+1]
   print('PASS concurrent creation assigns consecutive unique numbers, ignoring supplied old number')
   card=max(result['cards'],key=lambda c:c['number'])
   await page.reload(wait_until='domcontentloaded')
   await page.get_by_role('button',name=f"Delete gift card #{card['number']}",exact=True).click()
   dialog=page.get_by_role('dialog')
   await expect(dialog.get_by_text('Its number will never be used again.',exact=False)).to_be_visible()
   await dialog.get_by_role('button',name='Delete gift card',exact=True).click()
   await expect(dialog).to_have_count(0)
   await expect(page.get_by_role('button',name=f"Preview gift card #{card['number']}",exact=True)).to_have_count(0)
   await page.evaluate("async () => { window.cardClient = (await import('/src/integrations/supabase/client.ts')).supabase; }")
   next_card=await page.evaluate('''async ({id,token}) => {
     const sb=window.cardClient;
     const missing=await sb.rpc('get_gift_card_by_token',{p_token:token});
     if(missing.error || missing.data.length) throw new Error('Deleted link still returns a card');
     const next=await sb.from('gift_cards').insert({number:1,value:1,issue_date:'2026-12-10',notes:'Temporary number after deletion check'}).select().single();
     if(next.error) throw new Error(next.error.message);
     return {id:next.data.id,number:next.data.number};
   }''',{'id':card['id'],'token':card['token']})
   ids.append(next_card['id'])
   assert next_card['number']==card['number']+1
   print('PASS UI deletion retires link; new card does not reuse deleted highest number')
   immutable=await page.evaluate('''async ({id,number}) => {
    const result=await window.cardClient.from('gift_cards').update({number:1}).eq('id',id);
    const check=await window.cardClient.from('gift_cards').select('number').eq('id',id).single();
    return {rejected:!!result.error,number:check.data.number};
   }''',next_card)
   assert immutable['rejected'] and immutable['number']==next_card['number']
   print('PASS card numbers cannot be changed')
  finally:
   if ids:
    cleanup=await page.evaluate('''async ids => {
      const sb=(await import('/src/integrations/supabase/client.ts')).supabase;
      const result=await sb.from('gift_cards').delete().in('id',ids);
      if(result.error) throw new Error(result.error.message);
    }''',ids)
    print('Cleaned only cards created by this check; consumed numbers stay retired')
   await browser.close()
asyncio.run(main())
