begin;

-- Marques classées à la main, par domaine
with classement(categorie, domaines) as (
  values
    ('paris', 'betclic.fr sport.betclic.fr poker.betclic.fr turf.betclic.fr winamax.fr unibet.fr pmu.fr'),
    ('crypto', 'binance.com bingx.com bitpanda.com bybit.com coinbase.com deblock.com gate-io.com gomining.com kucoin.com meria.com mexc.com nexo.com okx.com phemex.com presearch.com uphold.com waltio.com youhodler.com'),
    ('energie', 'hello-watt.com libertewatts.com mint-energie.com ohm-energie.com sunology.com'),
    ('telephonie', 'airalo.com saily.com red-by-sfr.fr'),
    ('assurance', 'acheel.com assurly.com direct-assurance.fr l-olivier-assurance.com macif.fr'),
    ('cashback', 'attapoll.com bemyeye.com capital-koala.com coinpayu.com ebuyclub.com featurepoints.com freecash.fr honeygain.com igraal.com joko.com ladycashback.com letyshops.com luckycash.com macadam.app maximiles.com microsoftrewards.com mistplay.com myiyo.com poulpeo.com qmee.com quidco.com quoty.com rakuten.com shopmium.com streetbees.com swagbucks.com sweatcoin.com testerdesproduits.com topcashback.com wanteeed.com widilo.com yougov.com'),
    ('shopping', 'aliexpress.com anker.com autodoc.com bene-bono.com blissim.com breizh-encre.com bricozor.com bugaboo.com bulkpowders.com cartouche-du-toner.com crowdfarming.com deliveroo.com elmut.com emma-matelas.fr eneba.com happyvore.com hellofresh.com hindbag.com holy.com horace.com hsnstore.com hydratis.com ideel.com iherb.com irun.com kazidomi.com kfc.com la-belle-vie.com la-fourche.com lalalab.com lepantalon.com lesraffineurs.com maxicoffee.com meta-quest.com myprotein.com nespresso.com novoma.com nuki.com pampers.com passage-du-desir.com percentil.com pimpant.com refectory.fr showroomprive.com sushishop.com temu.com theproteinworks.com toogoodtogo.com ubaldi.com ubereats.com veepee.com vinted.fr voggt.com waterdrop.com whatnot.com xiaomi.com yfood.com zavvi.com')
)
update public.companies c
   set category = k.categorie
  from classement k
 where c.slug = any(string_to_array(k.domaines, ' '));

-- Marques avec des codes, restées à tort dans « banque » : « autre »
update public.companies c
   set category = 'autre'
 where c.category = 'banque'
   and c.id in (select company_id from public.announcements)
   and c.slug <> all(string_to_array('americanexpress.com anaxago.fr bankin.com bankybee.com bling.com boursorama.com bricks-co.com cashbee.com cic.fr creditmutuel.fr crowdpear.com distingobank.fr enerfip.com epargnoo.com etoro.com finary.com fortuneo.fr klarna.com konvi.com la-centrale-des-scpi.com linxea.com miimosa.com mintos.com mon-petit-placement.com mypos.com n26.com paypal.com qonto.fr raisin.com ramify.com revolut.com solylend.com sumeria.fr taptapsend.com traderepublic.com trading212.com tradingview.com twino.com wealthsimple.com wise.com yomoni.com', ' '));

commit;

select c.category, count(*) as codes
  from public.announcements a
  join public.companies c on c.id = a.company_id
 group by 1 order by 2 desc;
