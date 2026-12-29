/** Belongings, drawn small enough to sit on a shelf and to be pinned in the journal. */
import { Grid } from "./grid";

const DRAWN: Record<string, string> = {
  gardening: "....eee.../...e...e../.r.eeeee.e/..reeeeee./...eeeeee./...eEEEEe./....eeee..",
  lanternPhotos: "llllllllll/.y..y..y../sss.sssss./sDs.sgsds./sgs.sDsgs./sss.sssss.",
  northernLights: "..cccccc../..IIIIII../.IIsIIIII./.aaIIaaII./.IIaaIIaa./.yOyyOyyI./.OyyOyyOy./..yyOyyO..",
  cocoa: "..cccccc../.rrrrrrrr./.reeeeeer./.recccler./.reeceeer./.rrrrrrrr./..RRRRRR..",
  fiddle: ".eeeeeee../.eggggge../.eeeeeeeE./.egrgrgeE./.eeeeeeeE./.egggeeeE./.rrrrrrrE./..EEEEEEE.",
  baking: ".......cc./......lcc./.....lOl../....lOl.../...lOls.../..lOls..../ccll.s..../cc...ss...",
  journaling: "...cc...../...ss...../..iiii.yyy/..isii.yry/..iiii.yyy/..rrrr.yry/..iiii.yyy/..iiii....",
  skating: "s.s....s.s/.s.s..s.s./..s.ss.s../...s..s.../..s.ss.s../.s.s..s.s./s..s..s..s/s.........",
  reading: "....rr..../...rrrr.../..rrRRrr../.rrDyyDrr./.rDyeeyDr./rrDyeeyDrr/rRDDyyDDRr/rrrrrrrrrr",
  paperStars: "..e..a..../.eee.aa.r./..e.eaaerr/.yyeeeeeer/llllllllll/.lcccccccl/..lllllll./...ccccc..",
  stargazing: "ddddddddd./ds.....sd./dDDs.s..d./d.s...s.d./dss..s..d./dDDs.s..d./dDDsss..d./ddddddddd.",
  thrifting: "..ss....../.sssO...../..ss....../..sss..yy./..ssssyyyy/...sssyyyy/....ssss../.....cc.../...cccccc.",
  cameraStrap: ".....yy.../.....yy.../...llllll./..ll....ll/..lc....cl/..lc....cl/..lc....cl/..yy....yy/..ll....ll",
  candles: "..rrrrrr../.rrerrerr./.rrrrrrrr./..pppppp../.ppeppepp./..pppppp../...EEEE.../....y.....",
  mugs: ".rrr..eee./.rrrr.eeee/.rrr..eee./llllllllll/.ppp..DDD./.pppp.DDDD/.ppp..DDD./llllllllll",
  tokens: "eeeeeeeeee/eEeeeeeeEe/eeEeeeeEee/eeeEyyEeee/eeeyyOyeee/eeeyOyyeee/eeeeyyeeee/EEEEEEEEEE",
  plushies: ".ll....ll./.llllllll./.lnllllnl./.lleeeell./..lencel../.llllllll./lleeeeeell/.leeeeeel./.lll..lll.",
  lilies: "eeeeeeeeee/ee..r...ee/eg.rrr.gee/ee..r...ee/ee.ppp..ee/egggggg.ee/eeeeeeeeee/.ss.ss.ss.",
  pens: "...ccc..../...ccc..../..iiiii.../.iDDDDDi../.iDeeeDi../.iDedeDi../.iDDDDDi../.iiiiiii..",
  records: ".DDDDDDDD./DDDDDDDDDD/DDdDDDDdDD/DDDDDDDDDD/DDDDDDyyDD/DDDDDDDyDD/.DDDDDDDD.",
  crosswords: "eeeeeeeee./enegenege./eeeeeeeee./egenegene./eeeeeeeee./enegeneee./eeeeeeee../eeeeeee...",
  evergreen: "....ll..../....ll..../...llll.../...cccc.../..l.ll.l../..l.ll.l../.G.G.GG.G./.G.GG.G.G.",
  climbing: ".gggggggg./.gssssssg./.gsswsswg./.mmmmmmmm./.mDDDDDDm./.mmmmmmmm./rrrrr..rr./....rrrr..",
  plainDesign: "........../llllllllll/lOOOOOOOOl/.llllllll./.llllllll./..llllll../...cccc...",
  foxes: "O......O../OO....OO../OOOOOOOO../OnOOOOnO../.eOOOOe.../..eene.OO./..OOOO.OOe/.OOOOOOOe./.cccccccc.",
  sourdough: "..cccccc../..rrrrrr../.iiiiiiii./.iiiiiiii./.eEeeEeee./.eeyyyyee./.Eeyyyyee./.eeeeEeee.",
  birds: ".......mg./.....mmgg./....mmgg../...mmggD../..mmggD.../..mggD..../.ggDD...../.s......../s.........",
  shadowPlays: "eeeeeeeeee/eennneenne/eeenennnee/eennnenenn/eneenneene/eneeneneen/eenneeenne/eeeeeeeeee/....l...../....l.....",
  planner: ".ddddddd../.deeeeedr./.degggedr./.deeeeedr./.degggedr./.deeeeed../.ddddddd../...rr...../...r.r....",
  clutter: "...lll..../..lllll.../.Olnllcc../..rrrlccc./..rrrrcc../..rrrrl.../...ee...../..eeeee.../..gggee...",
  alcohol: ".iiiiiii../.irrrrrii./.iRrOrrrii/.irrrrri.i/.irrrrrii./..iRRRi.../...iii..../..iiiii...",
  earmuffs: "...gggg.../..g....g../.g......g./.g......g./DDD....DDD/DdD....DdD/DdD....DdD/DDD....DDD",
  cute: ".ee....ee./.eeeeeeee./.eeeeeeee./.EeeeeeeE./..eeeeee../.rrrrrrrr./.eeeeeeee./.eeewweee./.ee....ee.",
  glove: "..r.r.r.../.rr.r.rr../.rrrrrrr.r/.rrrrrrrrr/.rrrrrrrr./..rrrrrr../..eeeeee../..eEeEeE..",
  pineCone: "....p...../...pppr.../..pppppp../..eeeeee../...clc..../..clclc.../..lclcl.../..clclc.../...lcl....",
  bell: "....r...../...rrr..../...yyy..../..yeyyO.../..yeyyO.../..yyyyO.../.yyyyyyO../.OOOOOOO..",
  snowGlobe: "...IIII.../..IsIIII../.IIIpIsII./.IsppIIII./.IIpppIsI./.IssssssI./..ssssss../..cccccc../.cllllllc.",
  orange: "....pp..../...OOOO.../..OOyOOO../.OOyOOOOO./.OOOOOOOO./..OOOOeee./...OeeOe../.....O....",
  key: "...yyy..../..y...y.../..y...y.../...yyy..../....y...../....y...../....yy..../....y...../....yy....",
  top: "....l...../....l...../..rrrrr.../.rrerrrr../.yyyyyyy../..ppppp.../...ppp..../....l.....",
  thimble: "...yaey.../...eyay.../..gggggg../..gwgwgg../..ggwgwg../..gwgwgg../..ggwgwg../.gggggggg.",
  boat: "....e...../....ee..../....eeE.../....eeEE../eeeeeeEEEE/.eeeeEEEE./..eeeEEE..",
  candyCane: "...rree.../..r...ee../..e....r../.......r../......ee../......rr../......ee../......rr..",
  buttons: ".rrr....../rr.rr..DDD/rrrrrwDDDD/rr.rr.D.D./.rrr.wDDDD/...yyyw.../..yy.yy.../...yyy....",
  robin: "...lll..../..lnlll.../.Ollllll../..rrrlll../.rrrrlllyy/..rrrll.y./...rrl..yy/....g...../...ggg....",
  sock: "..eeeee.../..rrrrr.../..eeeee.../..rrrrr.../..eeeee.../..rrrrrr../..eeeeeee./...rrrrrr.",
  herCoat: "....mm..../...dddd.../.ddDDDDdd./dDDdDDdDDd/dDDDddDDDd/dDdDDDyDdd/dDdDDDDDdd/dddDDDyDdd/.ddDDDDDd./.dDDDDyDd./.dDgDDDDd./.dDDDDDDd./.dDDDDDDd./.ddddddDd.",
  herCrossword: "eeeeeeeeee/enneeenene/eeeeneeeee/enegegenee/eeeeeeeene/eneneeeeee/eeeeeenenD/eeneeeeeD./eeeeeeeD..",
  whistle: "........../.rrr....../r...r...../.DDDDDDD../DDDDDnDDDD/DDsDDDDDDD/DDDDD...../.DDD......",
};

export const THING_ART: Record<string, Grid> = Object.fromEntries(
  Object.entries(DRAWN).map(([id, picture]) => {
    const rows = picture.split("/");
    // Room for the outline around the edge.
    return [id, new Grid(12, rows.length + 2).stamp(rows, 1, 1).outline()];
  }),
);
