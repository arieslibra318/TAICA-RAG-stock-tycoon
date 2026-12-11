/*! 林教授客服式聊天視窗（《證券大亨》）｜零相依、單一檔案
 * 用法：<script src="lin-widget.js"></script>
 *       <script>LinWidget.init({ endpoint:'https://script.google.com/macros/s/XXXX/exec', cache:'qa_export.json',
 *                                onOpen(){ game.pause() }, onClose(){ game.resume() } });</script>
 * 連線方式：POST text/plain（避免瀏覽器跨網域預檢）。失敗時自動改播放預存回答（cache）。 */
(function () {
  const CSS = `
  .lw-root{--lw-bg:#14202e;--lw-panel:#1b2b3d;--lw-line:#2c4157;--lw-text:#e8eef5;--lw-dim:#9fb2c6;--lw-gold:#e0a93b;--lw-red:#8a1c1c;--lw-ok:#3fb27f;
    position:fixed;right:18px;bottom:16px;z-index:99999;font-family:"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif;color:var(--lw-text)}
  .lw-root *{box-sizing:border-box}
  .lw-fab{display:flex;align-items:flex-end;gap:0;cursor:pointer;border:0;background:none;padding:0}
  .lw-bubble{background:#fff;color:#243447;border-radius:14px;padding:10px 16px;margin:0 -10px 34px 0;font-size:14px;line-height:1.5;box-shadow:0 4px 18px rgba(0,0,0,.28);text-align:center;position:relative;animation:lw-pop .5s ease both}
  .lw-bubble b{color:var(--lw-red)}
  .lw-avatar{width:88px;height:88px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#34506b,#1b2b3d);border:3px solid var(--lw-gold);box-shadow:0 6px 18px rgba(0,0,0,.4);overflow:hidden;flex:none;transition:transform .2s}
  .lw-fab:hover .lw-avatar{transform:scale(1.06)}
  .lw-badge{position:absolute;right:2px;top:-4px;background:var(--lw-gold);color:#222;font-size:11px;font-weight:700;border-radius:10px;padding:1px 7px}
  .lw-panel{display:none;width:380px;max-width:calc(100vw - 24px);height:min(600px,calc(100vh - 32px));height:min(600px,calc(100dvh - 32px));background:var(--lw-bg);border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.5);overflow:hidden;flex-direction:column;border:1px solid var(--lw-line)}
  .lw-root.open .lw-panel{display:flex}.lw-root.open .lw-fab{display:none}
  .lw-head{background:var(--lw-red);display:flex;align-items:center;gap:10px;padding:10px 14px}
  .lw-head .lw-avatar{width:40px;height:40px;border-width:2px;box-shadow:none}
  .lw-title{flex:1;line-height:1.25}.lw-title b{font-size:17px;letter-spacing:.05em}.lw-title small{display:block;font-size:11px;opacity:.85}
  .lw-x{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;padding:2px 6px;line-height:1}
  .lw-mode{display:flex;align-items:center;gap:10px;padding:8px 14px;background:var(--lw-panel);border-bottom:1px solid var(--lw-line);font-size:12.5px}
  .lw-switch{position:relative;width:42px;height:24px;flex:none}
  .lw-switch input{opacity:0;width:0;height:0}
  .lw-slider{position:absolute;inset:0;background:#55667a;border-radius:24px;cursor:pointer;transition:.2s}
  .lw-slider:before{content:"";position:absolute;width:18px;height:18px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}
  .lw-switch input:checked+.lw-slider{background:var(--lw-ok)}.lw-switch input:checked+.lw-slider:before{transform:translateX(18px)}
  .lw-mode .lw-mtxt{flex:1;line-height:1.35}.lw-mode .lw-mtxt b{font-size:13.5px}.lw-mode .lw-mtxt>span{color:var(--lw-dim);display:block;font-size:11.5px}
  .lw-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:12px;scroll-behavior:smooth}
  .lw-m{max-width:92%;padding:10px 12px;border-radius:12px;font-size:14px;line-height:1.65;white-space:pre-wrap;word-break:break-word}
  .lw-m.bot{background:var(--lw-panel);border:1px solid var(--lw-line);align-self:flex-start;border-top-left-radius:3px}
  .lw-m.me{background:#2e6aa3;align-self:flex-end;border-top-right-radius:3px}
  .lw-m.sys{background:none;color:var(--lw-dim);font-size:12px;align-self:center;text-align:center;padding:2px}
  .lw-tag{display:inline-block;font-size:11px;border-radius:9px;padding:1px 8px;margin-bottom:6px;font-weight:600}
  .lw-tag.rag{background:rgba(63,178,127,.18);color:#6fe0ae}.lw-tag.no{background:rgba(224,169,59,.18);color:#f0c46a}.lw-tag.cache{background:rgba(159,178,198,.2);color:var(--lw-dim);margin-left:4px}
  .lw-cid{display:inline-block;background:rgba(224,169,59,.2);color:#f0c46a;border-radius:5px;padding:0 5px;font-size:12px;cursor:pointer;margin:0 1px}
  .lw-cards{margin-top:8px;border-top:1px dashed var(--lw-line);padding-top:6px;white-space:normal}
  .lw-cards summary{cursor:pointer;font-size:12.5px;color:var(--lw-gold);user-select:none}
  .lw-card{background:var(--lw-bg);border:1px solid var(--lw-line);border-radius:8px;padding:8px 10px;margin-top:6px;font-size:12.5px;line-height:1.55}
  .lw-card.hl{border-color:var(--lw-gold)}
  .lw-card h4{margin:0 0 3px;font-size:13px}.lw-card h4 em{font-style:normal;color:var(--lw-gold);margin-right:4px}
  .lw-card .meta{color:var(--lw-dim);font-size:11.5px;margin-bottom:3px}
  .lw-card .st-conflict{color:#ff9f6b}.lw-card .st-verified{color:#6fe0ae}.lw-card .st-user_supplied{color:#f0c46a}
  .lw-card a{color:#7fb7ff;word-break:break-all}.lw-card .txt{max-height:4.65em;overflow:hidden;cursor:pointer;color:#cfdbe8;margin-bottom:4px}.lw-card .txt.full{max-height:none}
  .lw-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 8px}
  .lw-chip{background:var(--lw-panel);border:1px solid var(--lw-line);color:var(--lw-text);border-radius:14px;padding:4px 10px;font-size:12.5px;cursor:pointer}.lw-chip:hover{border-color:var(--lw-gold)}
  .lw-sugg{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 2px;align-items:center}.lw-sugg i{font-style:normal;font-size:12px;opacity:.75;width:100%}.lw-sugg .lw-chip{text-align:left}
  .lw-in{display:flex;align-items:flex-end;gap:8px;padding:10px 12px;border-top:1px solid var(--lw-line);background:var(--lw-panel)}
  .lw-in textarea{flex:1;resize:none;height:40px;max-height:96px;border:1px solid var(--lw-line);background:var(--lw-bg);color:var(--lw-text);border-radius:10px;padding:9px 10px;font:inherit;font-size:14px;outline:none}
  .lw-in textarea:focus{border-color:var(--lw-gold)}
  .lw-send{width:40px;height:40px;border:0;border-radius:10px;background:var(--lw-gold);color:#222;font-size:18px;cursor:pointer;flex:none}.lw-send:disabled{opacity:.5;cursor:wait}
  .lw-foot{font-size:11px;color:var(--lw-dim);text-align:center;padding:4px 10px 8px;background:var(--lw-panel)}
  .lw-dots span{display:inline-block;width:6px;height:6px;margin:0 2px;border-radius:50%;background:var(--lw-dim);animation:lw-b 1s infinite}.lw-dots span:nth-child(2){animation-delay:.15s}.lw-dots span:nth-child(3){animation-delay:.3s}
  @keyframes lw-b{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
  @keyframes lw-pop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .lw-hbtn{background:none;border:0;color:#fff;font-size:20px;cursor:pointer;padding:2px 6px;line-height:1;opacity:.9}
  .lw-menu{display:none;position:absolute;right:10px;top:52px;z-index:3;background:var(--lw-panel);border:1px solid var(--lw-line);border-radius:10px;padding:10px;width:210px;box-shadow:0 8px 24px rgba(0,0,0,.45);font-size:13px}
  .lw-menu.show{display:block}.lw-menu label{display:block;color:var(--lw-dim);font-size:12px;margin-bottom:3px}
  .lw-menu input{width:100%;background:var(--lw-bg);border:1px solid var(--lw-line);color:var(--lw-text);border-radius:7px;padding:6px 8px;font:inherit;font-size:13px;margin-bottom:8px}
  .lw-menu button{display:block;width:100%;text-align:left;background:var(--lw-bg);border:1px solid var(--lw-line);color:var(--lw-text);border-radius:7px;padding:7px 9px;margin-top:6px;font:inherit;font-size:13px;cursor:pointer}.lw-menu button:hover{border-color:var(--lw-gold)}
  .lw-menu .cnt{color:var(--lw-dim);font-size:11.5px;margin-top:6px}
  .lw-cmp{display:flex;align-items:center;gap:6px;padding:6px 14px;background:var(--lw-panel);border-bottom:1px solid var(--lw-line);font-size:12.5px;color:var(--lw-dim)}
  .lw-cmp input{accent-color:var(--lw-gold);width:15px;height:15px}.lw-cmp b{color:var(--lw-text)}
  .lw-switch.dis{opacity:.4;pointer-events:none}
  .lw-rate{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;padding-top:7px;border-top:1px dashed var(--lw-line);white-space:normal;align-items:center}
  .lw-rate i{font-style:normal;font-size:11.5px;color:var(--lw-dim);margin-right:2px}
  .lw-rate button{background:var(--lw-bg);border:1px solid var(--lw-line);color:var(--lw-text);border-radius:12px;padding:2px 9px;font:inherit;font-size:12px;cursor:pointer}
  .lw-rate button.on{background:var(--lw-gold);color:#222;border-color:var(--lw-gold);font-weight:700}
  .lw-q{font-size:12px;color:var(--lw-dim);align-self:center;text-align:center}
  @media(max-width:520px){.lw-bubble{display:none}
    .lw-root{right:10px;bottom:calc(10px + env(safe-area-inset-bottom))}
    .lw-fab .lw-avatar{width:56px;height:56px;border-width:2px;opacity:.92}
    .lw-root.open{left:0;right:0;top:var(--lw-vvt,0px);bottom:auto}
    .lw-root.open .lw-panel{width:100%;max-width:100%;height:var(--lw-vvh,100dvh);border-radius:0;border:0}
    .lw-x{font-size:30px;min-width:44px;min-height:44px}}`;

  // 林教授頭像（原創：圓框眼鏡、灰髮、蝴蝶結）
  const AVATAR = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect width="100" height="100" fill="none"/><path d="M14 100c2-20 18-28 36-28s34 8 36 28z" fill="#2d3e50"/>
    <path d="M40 72l10 9 10-9-4-4h-12z" fill="#f4f1ea"/><path d="M42 80l8-4 8 4-8 5z" fill="#b3262b"/><circle cx="50" cy="80.5" r="2.3" fill="#7d1418"/>
    <ellipse cx="50" cy="46" rx="22" ry="25" fill="#f2c9a5"/><path d="M27 44c-3-22 12-31 23-31s26 9 23 31c-2-9-6-14-12-17-10 4-24 4-34 0-0 3-0 11 0 17z" fill="#cfd5dc"/>
    <path d="M28 44c-5 2-6 10-2 14 1-6 3-10 4-12z" fill="#cfd5dc"/><path d="M72 44c5 2 6 10 2 14-1-6-3-10-4-12z" fill="#cfd5dc"/>
    <path d="M33 38q8-6 16-1M51 37q8-5 16 1" stroke="#aab2bb" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <circle cx="40" cy="47" r="7.6" fill="#fff" fill-opacity=".55" stroke="#3b3b3b" stroke-width="2"/><circle cx="60" cy="47" r="7.6" fill="#fff" fill-opacity=".55" stroke="#3b3b3b" stroke-width="2"/>
    <path d="M47.6 46.5q2.4-2 4.8 0" stroke="#3b3b3b" stroke-width="2" fill="none"/><circle cx="40" cy="47.5" r="2.3" fill="#2a2a2a"/><circle cx="60" cy="47.5" r="2.3" fill="#2a2a2a"/>
    <path d="M50 52v6" stroke="#d9a888" stroke-width="2.2" stroke-linecap="round"/><path d="M42 63q8 7 16 0" stroke="#8a4a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M38 60q12 9 24 0q-4 4-12 4t-12-4z" fill="#dfe3e8" opacity=".9"/></svg>`;

  const EXAMPLES = ['證所稅風暴時，台股連續幾個營業日幾近無量下跌？', '國泰金（當年的國泰）股價最高漲到多少？', '融資最多可以借幾成？自備款要幾成？', '遊戲裡融資追繳的期限跟現實一樣嗎？'];
  // 簡體字保險：模型偶爾輸出簡體，顯示前轉成繁體（只轉「繁體中文不會用到」的簡體字，台、后、里、只、干等兩岸通用字不動）
  const S2T_S = "㐷㐽㑇㑈㑔㑩㓆㓥㓰㔉㖊㖞㘎㚯㛀㛟㛠㛣㛤㛿㟆㟜㟥㡎㤘㤽㥪㧏㧐㧑㧟㧰㨫㭎㭏㭣㭤㭴㱩㱮㲿㳔㳕㳠㳡㳢㳽㴋㶉㶶㶽㺍㻅㻏㻘䀥䁖䂵䃅䅉䅟䅪䇲䉤䌶䌷䌸䌹䌺䌻䌼䌽䌾䌿䍀䍁䍠䎬䏝䑽䓓䓕䓖䓨䗖䘛䘞䙊䙌䙓䜣䜤䜥䜧䜩䝙䞌䞍䞎䞐䟢䢀䢁䢂䥺䥽䥾䥿䦀䦁䦂䦃䦅䦆䦶䦷䩄䭪䯃䯄䯅䲝䲞䲟䲠䲡䲢䲣䴓䴔䴕䴖䴗䴘䴙䶮与专业丛东丝丢两严丧个临为丽举么义乌乐乔习乡书买乱争亏亚产亩亲亵亸亿仅从仑仓仪们众优会伛伞伟传伡伣伤伥伦伧伪伫体佥侠侣侥侦侧侨侩侪侬侭俣俦俨俩俪俫俭债倾偬偻偾偿傤傥傧储傩儿兑兖兰关兴兹养兽冁内冈册写军农冯冲决况冻净凄凉减凑凛凤凫凭凯击凿刍刘则刚创删别刬刭刹刽刾刿剀剂剐剑剥剧劝办务劢动励劲劳势勋勚匀匦匮区医华协单卖卢卤卧卫却卺厅历厉压厌厍厐厕厢厣厦厨厩厮县叁参叆叇双发变叙叠号叹叽吓吕吗吨听启吴呐呒呓呕呖呗员呙呛呜咏咙咛咝咤响哑哒哓哔哕哗哙哜哝哟唛唝唠唡唢唤啧啬啭啮啯啰啴啸喷喽喾嗫嗳嘘嘤嘱噜嚣团园囱围囵国图圆圣圹场坏块坚坛坜坝坞坟坠垄垅垆垒垦垩垫垭垯垱垲垴埘埙埚堑堕塆墙壮声壳壶壸处备复够头夹夺奁奂奋奖奥妆妇妈妩妪妫姗姹娄娅娆娇娈娱娲娴婳婴婵婶媪媭嫒嫔嫱嬷孙学孪宁宝实宠审宪宫宽宾寝对寻导寿将尔尘尝尧尴尽层屃屉届属屡屦屿岁岂岖岗岘岚岛岭岽岿峃峄峡峣峤峥峦峰崂崃崄崭嵘嵚嵝巅巩巯币帅师帏帐帜带帧帮帱帻帼幂并庄庆床庐庑库应庙庞废庼廪开异弃弑张弥弪弯弹强归当录彟彦彨彻径徕忆忏忧忾怀态怂怃怄怅怆怜总怼怿恋恒恳恶恸恹恺恻恼恽悦悫悬悭悮悯惊惧惨惩惫惬惭惮惯愠愤愦慑慭懑懒懔戆戋戏戗战戬戯户扑执扩扪扫扬扰抚抛抟抠抡抢护报担拟拢拣拥拦拧拨择挚挛挜挝挞挟挠挡挢挣挤挥挦捝捞损捡换捣掳掴掷掸掺掼揽揾揿搀搁搂搄搅携摄摅摆摇摈摊撄撑撵撷撸撺擜擞攒敌敚敛敩数斋斓斩断无旧时旷旸昙昵昼昽显晋晒晓晔晕晖暂暅暧术机杀杂权条来杨杩构枞枢枣枥枧枨枪枫枭柠柽栀栅标栈栉栊栋栌栎栏树栖样栾桠桡桢档桤桥桦桧桨桩桪梦梼梾梿检棁棂椁椝椟椠椢椤椫椭椮楼榄榅榇榈榉榝槚槛槟槠横樯樱橥橱橹橼檩欢欤欧歼殁殇残殒殓殚殡殴毁毂毕毙毡毵毶氇气氢氩氲汇汉汤汹沄沟没沣沤沥沦沧沨沩沪泞泪泶泷泸泺泻泼泽泾洁洒洼浃浅浆浇浈浉浊测浍济浏浐浑浒浓浔浕涚涛涝涞涟涠涡涢涣涤润涧涨涩渊渌渍渎渐渑渔渖渗温湾湿溁溃溅溆溇滗滚滞滟滠满滢滤滥滦滨滩滪潆潇潋潍潜潴澛澜濑濒灏灭灯灵灶灾灿炀炉炖炜炝点炼炽烁烂烃烛烟烦烧烨烩烫烬热焕焖焘煴爱爷牍牦牵牺犊状犷犸犹狈狝狞独狭狮狯狰狱狲猃猎猕猡猪猫猬献獭玑玙玚玛玮环现玱玺珐珑珰珲琎琏琐琼瑶瑷瑸璎瓒瓮瓯电画畅畴疖疗疟疠疡疬疭疮疯疱疴痈痉痒痖痨痪痫痴瘅瘆瘗瘘瘪瘫瘾瘿癞癣癫皑皱皲盏盐监盖盗盘眍眦眬睁睐睑瞆瞒瞩矫矶矾矿砀码砖砗砚砜砺砻砾础硁硕硖硗硙硚硵硷碍碛碜碱礼祃祎祢祯祷祸禀禄禅离秃秆秘积称秽秾稆税稣稳穑穞穷窃窍窎窑窜窝窥窦窭竖竞笃笋笔笕笺笼笾筚筛筜筝筹筼签筿简箓箦箧箨箩箪箫篑篓篮篯篱簖籁籴类籼粜粝粤粪粮粽糁糇糍紧絷緼縆纟纠纡红纣纤纥约级纨纩纪纫纬纭纮纯纰纱纲纳纴纵纶纷纸纹纺纻纼纽纾线绀绁绂练组绅细织终绉绊绋绌绍绎经绐绑绒结绔绕绖绗绘给绚绛络绝绞统绠绡绢绣绤绥绦继绨绩绪绫绬续绮绯绰绱绲绳维绵绶绷绸绹绺绻综绽绾绿缀缁缂缃缄缅缆缇缈缉缊缋缌缍缎缏缐缑缒缓缔缕编缗缘缙缚缛缜缝缞缟缠缡缢缣缤缥缦缧缨缩缪缫缬缭缮缯缰缱缲缳缴缵罂网罗罚罢罴羁羟羡群翘翙翚耢耧耸耻聂聋职聍联聩聪肃肠肤肮肴肾肿胀胁胆胧胨胪胫胶脉脍脏脐脑脓脔脚脱脶脸腘腭腻腼腽腾膑臜舆舣舰舱舻艰艳艺节芈芗芜芦苁苇苈苋苌苍苎苏苧茎茏茑茔茕茧荆荙荚荛荜荝荞荟荠荡荣荤荥荦荧荨荩荪荫荬荭荮药莅莱莲莳莴莶获莸莹莺莼萚萝萤营萦萧萨葱蒀蒇蒉蒋蒌蒏蓝蓟蓠蓣蓥蓦蔂蔷蔹蔺蔼蕰蕲蕴薮藓藴蘖虏虑虚虬虮虱虽虾虿蚀蚁蚂蚃蚕蚬蛊蛎蛏蛮蛰蛱蛲蛳蛴蜕蜗蝇蝈蝉蝼蝾螀螨蟏衅衔补衬衮袄袅袆袜袭袯装裆裈裢裣裤裥褛褴襕见观觃规觅视觇览觉觊觋觌觍觎觏觐觑觞触觯訚詟誉誊讠计订讣认讥讦讧讨让讪讫讬训议讯记讱讲讳讴讵讶讷许讹论讻讼讽设访诀证诂诃评诅识诇诈诉诊诋诌词诎诏诐译诒诓诔试诖诗诘诙诚诛诜话诞诟诠诡询诣诤该详诧诨诩诪诫诬语诮误诰诱诲诳说诵诶请诸诹诺读诼诽课诿谀谁谂调谄谅谆谇谈谉谊谋谌谍谎谏谐谑谒谓谔谕谖谗谘谙谚谛谜谝谞谟谠谡谢谣谤谥谦谧谨谩谪谫谬谭谮谯谰谱谲谳谴谵谶豮贝贞负贠贡财责贤败账货质贩贪贫贬购贮贯贰贱贲贳贴贵贶贷贸费贺贻贼贽贾贿赀赁赂赃资赅赆赇赈赉赊赋赌赍赎赏赐赑赒赓赔赕赖赗赘赙赚赛赜赝赞赟赠赡赢赣赪赵赶趋趱趸跃跄跞践跶跷跸跹跻踌踪踬踯蹑蹒蹰蹿躏躜躯輼车轧轨轩轪轫转轭轮软轰轱轲轳轴轵轶轷轸轹轺轻轼载轾轿辀辁辂较辄辅辆辇辈辉辊辋辌辍辎辏辐辑辒输辔辕辖辗辘辙辚辞辩辫边辽达迁过迈运还这进远违连迟迩迳迹选逊递逦逻遗遥邓邝邬邮邹邺邻郏郐郑郓郦郧郸酂酝酦酱酽酾酿醖释鉴銮錾钅钆钇针钉钊钋钌钍钎钏钐钑钒钓钔钕钖钗钘钙钚钛钜钝钞钟钠钡钢钣钤钥钦钧钨钩钪钫钬钭钮钯钰钱钲钳钴钵钶钷钸钹钺钻钼钽钾钿铀铁铂铃铄铅铆铇铈铉铊铋铌铍铎铏铐铑铒铓铔铕铖铗铘铙铚铛铜铝铞铟铠铡铢铣铤铥铦铧铨铩铪铫铬铭铮铯铰铱铲铳铴铵银铷铸铹铺铻铼铽链铿销锁锂锃锄锅锆锇锈锉锊锋锌锍锎锏锐锑锒锓锔锕锖锗锘错锚锛锜锝锞锟锠锡锢锣锤锥锦锧锨锩锪锫锬锭键锯锰锱锲锳锴锵锶锷锸锹锺锻锼锽锾锿镀镁镂镃镄镅镆镇镈镉镊镋镌镍镎镏镐镑镒镓镔镕镖镗镘镙镚镛镜镝镞镟镠镡镢镣镤镥镦镧镨镩镪镫镬镭镮镯镰镱镲镳镴镵镶长门闩闪闫闬闭问闯闰闱闲闳间闵闶闷闸闹闺闻闼闽闾闿阀阁阂阃阄阅阆阇阈阉阊阋阌阍阎阏阐阑阒阓阔阕阖阗阘阙阚阛队阳阴阵阶际陆陇陈陉陕陦陧陨险随隐隶隽难雇雏雠雳雾霁霉霡霭靓靔静靥鞑鞒鞯鞲韦韧韨韩韪韫韬韵页顶顷顸项顺须顼顽顾顿颀颁颂颃预颅领颇颈颉颊颋颌颍颎颏颐频颒颓颔颕颖颗题颙颚颛颜额颞颟颠颡颢颣颤颥颦颧风飏飐飑飒飓飔飕飖飗飘飙飚飞飨餍饣饤饥饦饧饨饩饪饫饬饭饮饯饰饱饲饳饴饵饶饷饸饹饺饻饼饽饾饿馀馁馂馃馄馅馆馇馈馉馊馋馌馍馎馏馐馑馒馓馔馕马驭驮驯驰驱驲驳驴驵驶驷驸驹驺驻驼驽驾驿骀骁骂骃骄骅骆骇骈骉骊骋验骍骎骏骐骑骒骓骔骕骖骗骘骙骚骛骜骝骞骟骠骡骢骣骤骥骦骧髅髋髌鬓鬶魇魉鱼鱽鱾鱿鲀鲁鲂鲃鲄鲅鲆鲇鲈鲉鲊鲋鲌鲍鲎鲏鲐鲑鲒鲓鲔鲕鲖鲗鲘鲙鲚鲛鲜鲝鲞鲟鲠鲡鲢鲣鲤鲥鲦鲧鲨鲩鲪鲫鲬鲭鲮鲯鲰鲱鲲鲳鲴鲵鲶鲷鲸鲹鲺鲻鲼鲽鲾鲿鳀鳁鳂鳃鳄鳅鳆鳇鳈鳉鳊鳋鳌鳍鳎鳏鳐鳑鳒鳓鳔鳕鳖鳗鳘鳙鳚鳛鳜鳝鳞鳟鳠鳡鳢鳣鳤鸟鸠鸡鸢鸣鸤鸥鸦鸧鸨鸩鸪鸫鸬鸭鸮鸯鸰鸱鸲鸳鸴鸵鸶鸷鸸鸹鸺鸻鸼鸽鸾鸿鹀鹁鹂鹃鹄鹅鹆鹇鹈鹉鹊鹋鹌鹍鹎鹏鹐鹑鹒鹓鹔鹕鹖鹗鹘鹙鹚鹛鹜鹝鹞鹟鹠鹡鹢鹣鹤鹥鹦鹧鹨鹩鹪鹫鹬鹭鹮鹯鹰鹱鹲鹳鹴鹾麦麸麹麺麽黄黉黡黩黪黾鼋鼌鼍鼹齐齑齿龀龁龂龃龄龅龆龇龈龉龊龋龌龙龚龛龟鿎鿏鿒鿔𠀾𠆲𠆿𠇹𠉂𠉗𠋆𠚳𠛅𠛆𠛾𠡠𠮶𠯟𠯠𠰱𠰷𠱞𠲥𠴛𠴢𠵸𠵾𡋀𡋗𡋤𡍣𡒄𡝠𡞋𡞱𡠟𡥧𡭜𡭬𡳃𡳒𡶴𡸃𡺃𡺄𢋈𢗓𢘙𢘝𢘞𢙏𢙐𢙑𢙒𢙓𢛯𢠁𢢐𢧐𢫊𢫞𢫬𢬍𢬦𢭏𢽾𣃁𣆐𣈣𣍨𣍯𣍰𣎑𣏢𣐕𣐤𣑶𣒌𣓿𣔌𣗊𣗋𣗙𣘐𣘓𣘴𣘷𣚚𣞎𣨼𣭤𣯣𣱝𣲗𣲘𣳆𣶩𣶫𣶭𣷷𣸣𣺼𣺽𣽷𤆡𤆢𤇃𤇄𤇭𤇹𤈶𤈷𤊀𤊰𤋏𤎺𤎻𤙯𤝢𤞃𤞤𤠋𤦀𤩽𤳄𤶊𤶧𤻊𤽯𤾀𤿲𥁢𥅘𥅴𥅿𥆧𥇢𥎝𥐟𥐯𥐰𥐻𥞦𥧂𥩟𥩺𥫣𥬀𥬞𥬠𥭉𥮋𥮜𥮾𥱔𥹥𥺅𥺇𦈈𦈉𦈋𦈌𦈎𦈏𦈐𦈑𦈒𦈓𦈔𦈕𦈖𦈗𦈘𦈙𦈚𦈛𦈜𦈝𦈞𦈟𦈠𦈡𦍠𦛨𦝼𦟗𦨩𦰏𦰴𦶟𦶻𦻕𧉐𧉞𧌥𧏖𧏗𧑏𧒭𧜭𧝝𧝧𧮪𧳕𧹑𧹒𧹓𧹔𧹕𧹖𧹗𧿈𨀁𨀱𨁴𨂺𨄄𨅛𨅫𨅬𨉗𨐅𨐆𨐇𨐈𨐉𨐊𨑹𨟳𨠨𨡙𨡺𨤰𨰾𨰿𨱀𨱁𨱂𨱃𨱄𨱅𨱆𨱇𨱈𨱉𨱊𨱋𨱌𨱍𨱎𨱏𨱐𨱑𨱒𨱓𨱔𨱕𨱖𨷿𨸀𨸁𨸂𨸃𨸄𨸅𨸆𨸇𨸉𨸊𨸋𨸌𨸎𨸘𨸟𩏼𩏽𩏾𩏿𩐀𩓋𩖕𩖖𩖗𩙥𩙦𩙧𩙨𩙩𩙪𩙫𩙬𩙭𩙮𩙯𩙰𩟿𩠀𩠁𩠂𩠃𩠅𩠆𩠇𩠈𩠉𩠊𩠋𩠌𩠎𩠏𩠠𩡖𩧦𩧨𩧩𩧪𩧫𩧬𩧭𩧮𩧯𩧰𩧱𩧲𩧳𩧴𩧵𩧶𩧸𩧺𩧻𩧼𩧿𩨀𩨁𩨂𩨃𩨄𩨅𩨆𩨇𩨈𩨉𩨊𩨋𩨌𩨍𩨎𩨏𩨐𩩈𩬣𩬤𩭹𩯒𩰰𩲒𩴌𩽹𩽺𩽻𩽼𩽽𩽾𩽿𩾁𩾂𩾃𩾄𩾅𩾆𩾇𩾈𩾊𩾋𩾌𩾎𪉂𪉃𪉄𪉅𪉆𪉈𪉉𪉊𪉋𪉌𪉍𪉎𪉏𪉐𪉑𪉒𪉔𪉕𪎈𪎉𪎊𪎋𪎌𪑅𪔭𪚏𪚐𪜎𪞝𪟎𪟝𪠀𪠟𪠡𪠳𪠵𪠸𪠺𪠽𪡀𪡃𪡋𪡏𪡛𪡞𪡺𪢌𪢐𪢒𪢕𪢖𪢠𪢮𪢸𪣆𪣒𪣻𪤄𪤚𪥠𪥫𪥰𪥿𪧀𪧘𪨊𪨗𪨧𪨩𪨶𪨷𪨹𪩇𪩎𪩘𪩛𪩷𪩸𪪏𪪑𪪞𪪴𪪼𪫌𪫡𪫷𪫺𪬚𪬯𪭝𪭢𪭧𪭯𪭵𪭾𪮃𪮋𪮖𪮳𪮶𪯋𪰶𪱥𪱷𪲎𪲔𪲛𪲮𪳍𪳗𪴙𪵑𪵣𪵱𪶄𪶒𪶮𪷍𪷽𪸕𪸩𪹀𪹠𪹳𪹹𪺣𪺪𪺭𪺷𪺸𪺻𪺽𪻐𪻨𪻲𪻺𪼋𪼴𪽈𪽝𪽪𪽭𪽮𪽴𪽷𪾔𪾢𪾣𪾦𪾸𪿊𪿞𪿫𪿵𫀌𫀓𫀨𫀬𫀮𫁂𫁟𫁡𫁱𫁲𫁳𫁷𫁺𫂃𫂆𫂈𫂖𫂿𫃗𫄙𫄚𫄛𫄜𫄝𫄞𫄟𫄠𫄡𫄢𫄣𫄤𫄥𫄦𫄧𫄨𫄩𫄪𫄫𫄬𫄭𫄮𫄯𫄰𫄱𫄲𫄳𫄴𫄵𫄶𫄷𫄸𫄹𫅅𫅗𫅥𫅭𫅼𫆏𫆝𫆫𫇘𫇛𫇪𫇭𫇴𫇽𫈉𫈎𫈟𫈵𫉁𫉄𫊪𫊮𫊸𫊹𫊻𫋇𫋌𫋲𫋷𫋹𫋻𫌀𫌇𫌋𫌨𫌪𫌫𫌬𫌭𫌯𫍐𫍙𫍚𫍛𫍜𫍝𫍞𫍟𫍠𫍡𫍢𫍣𫍤𫍥𫍦𫍧𫍨𫍩𫍪𫍫𫍬𫍭𫍮𫍯𫍰𫍱𫍲𫍳𫍴𫍵𫍶𫍷𫍸𫍹𫍺𫍻𫍼𫍽𫍾𫍿𫎆𫎌𫎦𫎧𫎨𫎩𫎪𫎫𫎬𫎭𫎱𫎳𫎸𫎺𫏃𫏆𫏋𫏌𫏐𫏑𫏕𫏞𫏨𫐄𫐅𫐆𫐇𫐈𫐉𫐊𫐋𫐌𫐍𫐎𫐏𫐐𫐑𫐒𫐓𫐔𫐕𫐖𫐗𫐘𫐙𫐷𫑘𫑡𫑷𫓥𫓦𫓧𫓨𫓩𫓪𫓫𫓬𫓭𫓮𫓯𫓰𫓱𫓲𫓳𫓴𫓵𫓶𫓷𫓸𫓹𫓺𫓻𫓼𫓽𫓾𫓿𫔀𫔁𫔂𫔃𫔄𫔅𫔆𫔇𫔈𫔉𫔊𫔋𫔌𫔍𫔎𫔏𫔐𫔑𫔒𫔓𫔔𫔕𫔖𫔭𫔮𫔯𫔰𫔲𫔴𫔵𫔶𫔽𫕚𫕥𫕨𫖃𫖅𫖇𫖑𫖒𫖓𫖔𫖕𫖖𫖪𫖫𫖬𫖭𫖮𫖯𫖰𫖱𫖲𫖳𫖴𫖵𫖶𫖷𫖸𫖹𫖺𫗇𫗈𫗉𫗊𫗋𫗚𫗞𫗟𫗠𫗡𫗢𫗣𫗤𫗥𫗦𫗧𫗨𫗩𫗪𫗫𫗬𫗭𫗮𫗯𫗰𫗱𫗳𫗴𫗵𫘛𫘜𫘝𫘞𫘟𫘠𫘡𫘣𫘤𫘥𫘦𫘧𫘨𫘩𫘪𫘫𫘬𫘭𫘮𫘯𫘰𫘱𫘽𫙂𫚈𫚉𫚊𫚋𫚌𫚍𫚎𫚏𫚐𫚑𫚒𫚓𫚔𫚕𫚖𫚗𫚘𫚙𫚚𫚛𫚜𫚝𫚞𫚟𫚠𫚡𫚢𫚣𫚤𫚥𫚦𫚧𫚨𫚩𫚪𫚫𫚬𫚭𫛚𫛛𫛜𫛝𫛞𫛟𫛠𫛡𫛢𫛣𫛤𫛥𫛦𫛧𫛨𫛩𫛪𫛫𫛬𫛭𫛮𫛯𫛰𫛱𫛲𫛳𫛴𫛵𫛶𫛷𫛸𫛹𫛺𫛻𫛼𫛽𫛾𫜀𫜁𫜂𫜃𫜄𫜅𫜊𫜑𫜒𫜓𫜔𫜕𫜙𫜟𫜨𫜩𫜪𫜫𫜬𫜭𫜮𫜯𫜰𫜲𫜳𫝈𫝋𫝦𫝧𫝨𫝩𫝪𫝫𫝬𫝭𫝮𫝵𫞅𫞗𫞚𫞛𫞝𫞠𫞡𫞢𫞣𫞥𫞦𫞧𫞨𫞩𫞷𫟃𫟄𫟅𫟆𫟇𫟑𫟕𫟞𫟟𫟠𫟡𫟢𫟤𫟥𫟦𫟫𫟬𫟲𫟳𫟴𫟵𫟶𫟷𫟸𫟹𫟺𫟻𫟼𫟽𫟾𫟿𫠀𫠁𫠂𫠅𫠆𫠇𫠈𫠊𫠋𫠌𫠏𫠐𫠑𫠒𫠖𫠜𫢸𫧃𫧮𫫇𫬐𫭟𫭢𫭼𫮃𫰛𫵷𫶇𫷷𫸩𬀩𬀪𬂩𬃊𬇕𬇙𬇹𬉼𬊈𬊤𬍛𬍡𬍤𬒈𬒗𬕂𬘓𬘘𬘡𬘩𬘫𬘬𬘭𬘯𬙂𬙊𬙋𬜬𬜯𬞟𬟁𬟽𬣙𬣞𬣡𬣳𬤇𬤊𬤝𬨂𬨎𬩽𬪩𬬩𬬭𬬮𬬱𬬸𬬹𬬻𬬿𬭁𬭊𬭎𬭚𬭛𬭤𬭩𬭬𬭭𬭯𬭳𬭶𬭸𬭼𬮱𬮿𬯀𬯎𬱖𬱟𬳵𬳶𬳽𬳿𬴂𬴃𬴊𬶋𬶍𬶏𬶐𬶟𬶠𬶨𬶭𬶮𬷕𬸘𬸚𬸣𬸦𬸪𬸯𬹼𬺈𬺓𰬸𰰨𰶎𰾄𰾭𱊜", S2T_T = "傌偑㑳倲㑯儸𠗣劏劃劚噚喎㘚㜄媰𡞵𡢃㜏孋𡠹㠏𡾱嵾幓㥮懤慺掆㩳撝擓擽㩜棡椲𣙎樢樫殰殨瀇濧灡澾濄𣾷瀰潚鸂燶煱獱璯𤫩𤪺䁻瞜碽磾稏穇𥢢筴籔䊷紬縳絅䋙䋚綐綵䋻䋹繿繸䍦䎱膞𦪙薵薳藭罃螮𧝞𧜗𧜵䙡襬訢鿁𧩙䜀讌貙𧵳䝼𧶧賰躎𨊰𨊸𨋢釾鏺䥱𨯅𨦫𨧜䥇鐯鐥钁䦛䦟靦𩞯𩣑騧䯀䱽𩶘鮣鰆鰌鰧䱷鳾鵁鴷鶄鶪鷉鸊龑與專業叢東絲丟兩嚴喪個臨爲麗舉麼義烏樂喬習鄉書買亂爭虧亞產畝親褻嚲億僅從侖倉儀們衆優會傴傘偉傳俥俔傷倀倫傖僞佇體僉俠侶僥偵側僑儈儕儂儘俁儔儼倆儷倈儉債傾傯僂僨償儎儻儐儲儺兒兌兗蘭關興茲養獸囅內岡冊寫軍農馮衝決況凍淨悽涼減湊凜鳳鳧憑凱擊鑿芻劉則剛創刪別剗剄剎劊㓨劌剴劑剮劍剝劇勸辦務勱動勵勁勞勢勳勩勻匭匱區醫華協單賣盧滷臥衛卻巹廳歷厲壓厭厙龎廁廂厴廈廚廄廝縣叄參靉靆雙發變敘疊號嘆嘰嚇呂嗎噸聽啓吳吶嘸囈嘔嚦唄員咼嗆嗚詠嚨嚀噝吒響啞噠嘵嗶噦譁噲嚌噥喲嘜嗊嘮啢嗩喚嘖嗇囀齧嘓囉嘽嘯噴嘍嚳囁噯噓嚶囑嚕囂團園囪圍圇國圖圓聖壙場壞塊堅壇壢壩塢墳墜壟壠壚壘墾堊墊埡墶壋塏堖塒壎堝塹墮壪牆壯聲殼壺壼處備復夠頭夾奪奩奐奮獎奧妝婦媽嫵嫗嬀姍奼婁婭嬈嬌孌娛媧嫺嫿嬰嬋嬸媼嬃嬡嬪嬙嬤孫學孿寧寶實寵審憲宮寬賓寢對尋導壽將爾塵嘗堯尷盡層屓屜屆屬屢屨嶼歲豈嶇崗峴嵐島嶺崬巋嶨嶧峽嶢嶠崢巒峯嶗崍嶮嶄嶸嶔嶁巔鞏巰幣帥師幃帳幟帶幀幫幬幘幗冪並莊慶牀廬廡庫應廟龐廢廎廩開異棄弒張彌弳彎彈強歸當錄彠彥彲徹徑徠憶懺憂愾懷態慫憮慪悵愴憐總懟懌戀恆懇惡慟懨愷惻惱惲悅愨懸慳悞憫驚懼慘懲憊愜慚憚慣慍憤憒懾憖懣懶懍戇戔戲戧戰戩戱戶撲執擴捫掃揚擾撫拋摶摳掄搶護報擔擬攏揀擁攔擰撥擇摯攣掗撾撻挾撓擋撟掙擠揮撏挩撈損撿換搗擄摑擲撣摻摜攬搵撳攙擱摟揯攪攜攝攄擺搖擯攤攖撐攆擷擼攛㩵擻攢敵敓斂斆數齋斕斬斷無舊時曠暘曇暱晝曨顯晉曬曉曄暈暉暫𣈶曖術機殺雜權條來楊榪構樅樞棗櫪梘棖槍楓梟檸檉梔柵標棧櫛櫳棟櫨櫟欄樹棲樣欒椏橈楨檔榿橋樺檜槳樁樳夢檮棶槤檢梲欞槨槼櫝槧槶欏樿橢槮樓欖榲櫬櫚櫸樧檟檻檳櫧橫檣櫻櫫櫥櫓櫞檁歡歟歐殲歿殤殘殞殮殫殯毆毀轂畢斃氈毿𣯶氌氣氫氬氳匯漢湯洶澐溝沒灃漚瀝淪滄渢潙滬濘淚澩瀧瀘濼瀉潑澤涇潔灑窪浹淺漿澆湞溮濁測澮濟瀏滻渾滸濃潯濜涗濤澇淶漣潿渦溳渙滌潤澗漲澀淵淥漬瀆漸澠漁瀋滲溫灣溼濚潰濺漵漊潷滾滯灩灄滿瀅濾濫灤濱灘澦瀠瀟瀲濰潛瀦瀂瀾瀨瀕灝滅燈靈竈災燦煬爐燉煒熗點煉熾爍爛烴燭煙煩燒燁燴燙燼熱煥燜燾熅愛爺牘犛牽犧犢狀獷獁猶狽獮獰獨狹獅獪猙獄猻獫獵獼玀豬貓蝟獻獺璣璵瑒瑪瑋環現瑲璽琺瓏璫琿璡璉瑣瓊瑤璦璸瓔瓚甕甌電畫暢疇癤療瘧癘瘍癧瘲瘡瘋皰痾癰痙癢瘂癆瘓癇癡癉瘮瘞瘻癟癱癮癭癩癬癲皚皺皸盞鹽監蓋盜盤瞘眥矓睜睞瞼瞶瞞矚矯磯礬礦碭碼磚硨硯碸礪礱礫礎硜碩硤磽磑礄磠礆礙磧磣鹼禮禡禕禰禎禱禍稟祿禪離禿稈祕積稱穢穠穭稅穌穩穡穭窮竊竅窵窯竄窩窺竇窶豎競篤筍筆筧箋籠籩篳篩簹箏籌篔籤篠簡籙簀篋籜籮簞簫簣簍籃籛籬籪籟糴類秈糶糲粵糞糧糉糝餱餈緊縶縕緪糹糾紆紅紂纖紇約級紈纊紀紉緯紜紘純紕紗綱納紝縱綸紛紙紋紡紵紖紐紓線紺紲紱練組紳細織終縐絆紼絀紹繹經紿綁絨結絝繞絰絎繪給絢絳絡絕絞統綆綃絹繡綌綏絛繼綈績緒綾緓續綺緋綽鞝緄繩維綿綬繃綢綯綹綣綜綻綰綠綴緇緙緗緘緬纜緹緲緝縕繢緦綞緞緶線緱縋緩締縷編緡緣縉縛縟縝縫縗縞纏縭縊縑繽縹縵縲纓縮繆繅纈繚繕繒繮繾繰繯繳纘罌網羅罰罷羆羈羥羨羣翹翽翬耮耬聳恥聶聾職聹聯聵聰肅腸膚骯餚腎腫脹脅膽朧腖臚脛膠脈膾髒臍腦膿臠腳脫腡臉膕齶膩靦膃騰臏臢輿艤艦艙艫艱豔藝節羋薌蕪蘆蓯葦藶莧萇蒼苧蘇薴莖蘢蔦塋煢繭荊薘莢蕘蓽萴蕎薈薺蕩榮葷滎犖熒蕁藎蓀蔭蕒葒葤藥蒞萊蓮蒔萵薟獲蕕瑩鶯蓴蘀蘿螢營縈蕭薩蔥蒕蕆蕢蔣蔞醟藍薊蘺蕷鎣驀虆薔蘞藺藹薀蘄蘊藪蘚蘊櫱虜慮虛虯蟣蝨雖蝦蠆蝕蟻螞蠁蠶蜆蠱蠣蟶蠻蟄蛺蟯螄蠐蛻蝸蠅蟈蟬螻蠑螿蟎蠨釁銜補襯袞襖嫋褘襪襲襏裝襠褌褳襝褲襉褸襤襴見觀覎規覓視覘覽覺覬覡覿覥覦覯覲覷觴觸觶誾讋譽謄訁計訂訃認譏訐訌討讓訕訖託訓議訊記訒講諱謳詎訝訥許訛論訩訟諷設訪訣證詁訶評詛識詗詐訴診詆謅詞詘詔詖譯詒誆誄試詿詩詰詼誠誅詵話誕詬詮詭詢詣諍該詳詫諢詡譸誡誣語誚誤誥誘誨誑說誦誒請諸諏諾讀諑誹課諉諛誰諗調諂諒諄誶談讅誼謀諶諜謊諫諧謔謁謂諤諭諼讒諮諳諺諦謎諞諝謨讜謖謝謠謗諡謙謐謹謾謫譾謬譚譖譙讕譜譎讞譴譫讖豶貝貞負貟貢財責賢敗賬貨質販貪貧貶購貯貫貳賤賁貰貼貴貺貸貿費賀貽賊贄賈賄貲賃賂贓資賅贐賕賑賚賒賦賭齎贖賞賜贔賙賡賠賧賴賵贅賻賺賽賾贗贊贇贈贍贏贛赬趙趕趨趲躉躍蹌躒踐躂蹺蹕躚躋躊蹤躓躑躡蹣躕躥躪躦軀轀車軋軌軒軑軔轉軛輪軟轟軲軻轤軸軹軼軤軫轢軺輕軾載輊轎輈輇輅較輒輔輛輦輩輝輥輞輬輟輜輳輻輯轀輸轡轅轄輾轆轍轔辭辯辮邊遼達遷過邁運還這進遠違連遲邇逕跡選遜遞邐邏遺遙鄧鄺鄔郵鄒鄴鄰郟鄶鄭鄆酈鄖鄲酇醞醱醬釅釃釀醞釋鑑鑾鏨釒釓釔針釘釗釙釕釷釺釧釤鈒釩釣鍆釹鍚釵鈃鈣鈈鈦鉅鈍鈔鍾鈉鋇鋼鈑鈐鑰欽鈞鎢鉤鈧鈁鈥鈄鈕鈀鈺錢鉦鉗鈷鉢鈳鉕鈽鈸鉞鑽鉬鉭鉀鈿鈾鐵鉑鈴鑠鉛鉚鉋鈰鉉鉈鉍鈮鈹鐸鉶銬銠鉺鋩錏銪鋮鋏鋣鐃銍鐺銅鋁銱銦鎧鍘銖銑鋌銩銛鏵銓鎩鉿銚鉻銘錚銫鉸銥鏟銃鐋銨銀銣鑄鐒鋪鋙錸鋱鏈鏗銷鎖鋰鋥鋤鍋鋯鋨鏽銼鋝鋒鋅鋶鐦鐧銳銻鋃鋟鋦錒錆鍺鍩錯錨錛錡鍀錁錕錩錫錮鑼錘錐錦鑕鍁錈鍃錇錟錠鍵鋸錳錙鍥鍈鍇鏘鍶鍔鍤鍬鍾鍛鎪鍠鍰鎄鍍鎂鏤鎡鐨鎇鏌鎮鎛鎘鑷钂鐫鎳鎿鎦鎬鎊鎰鎵鑌鎔鏢鏜鏝鏍鏰鏞鏡鏑鏃鏇鏐鐔钁鐐鏷鑥鐓鑭鐠鑹鏹鐙鑊鐳鐶鐲鐮鐿鑔鑣鑞鑱鑲長門閂閃閆閈閉問闖閏闈閒閎間閔閌悶閘鬧閨聞闥閩閭闓閥閣閡閫鬮閱閬闍閾閹閶鬩閿閽閻閼闡闌闃闠闊闋闔闐闒闕闞闤隊陽陰陣階際陸隴陳陘陝隯隉隕險隨隱隸雋難僱雛讎靂霧霽黴霢靄靚靝靜靨韃鞽韉韝韋韌韍韓韙韞韜韻頁頂頃頇項順須頊頑顧頓頎頒頌頏預顱領頗頸頡頰頲頜潁熲頦頤頻頮頹頷頴穎顆題顒顎顓顏額顳顢顛顙顥纇顫顬顰顴風颺颭颮颯颶颸颼颻飀飄飆飈飛饗饜飠飣飢飥餳飩餼飪飫飭飯飲餞飾飽飼飿飴餌饒餉餄餎餃餏餅餑餖餓餘餒餕餜餛餡館餷饋餶餿饞饁饃餺餾饈饉饅饊饌饢馬馭馱馴馳驅馹駁驢駔駛駟駙駒騶駐駝駑駕驛駘驍罵駰驕驊駱駭駢驫驪騁驗騂駸駿騏騎騍騅騌驌驂騙騭騤騷騖驁騮騫騸驃騾驄驏驟驥驦驤髏髖髕鬢鬹魘魎魚魛魢魷魨魯魴䰾魺鮁鮃鮎鱸鮋鮓鮒鮊鮑鱟鮍鮐鮭鮚鮳鮪鮞鮦鰂鮜鱠鱭鮫鮮鮺鯗鱘鯁鱺鰱鰹鯉鰣鰷鯀鯊鯇鮶鯽鯒鯖鯪鯕鯫鯡鯤鯧鯝鯢鯰鯛鯨鰺鯴鯔鱝鰈鰏鱨鯷鰮鰃鰓鱷鰍鰒鰉鰁鱂鯿鰠鰲鰭鰨鰥鰩鰟鰜鰳鰾鱈鱉鰻鰵鱅䲁鰼鱖鱔鱗鱒鱯鱤鱧鱣䲘鳥鳩雞鳶鳴鳲鷗鴉鶬鴇鴆鴣鶇鸕鴨鴞鴦鴒鴟鴝鴛鷽鴕鷥鷙鴯鴰鵂鴴鵃鴿鸞鴻鵐鵓鸝鵑鵠鵝鵒鷳鵜鵡鵲鶓鵪鵾鵯鵬鵮鶉鶊鵷鷫鶘鶡鶚鶻鶖鷀鶥鶩鷊鷂鶲鶹鶺鷁鶼鶴鷖鸚鷓鷚鷯鷦鷲鷸鷺䴉鸇鷹鸌鸏鸛鸘鹺麥麩麴麪麼黃黌黶黷黲黽黿鼂鼉鼴齊齏齒齔齕齗齟齡齙齠齜齦齬齪齲齷龍龔龕龜䃮䥑鿓鎶𠁞儣𠌥俓㒓𠏢儭𠠎剾𠞆𪟖勑嗰哯噅㘉嚧囃𡅏𡃕𡄔𡄣㗲𡓾𡑭壗𡔖壈㜷㜗㜢孎孻𡮉𡮣𡳳𦘧嵼𡽗嶈嶘㢝㦛𢤱𢣚𢣭愻憹𢠼憢懀㦎懎𤢻戰𢷮𢶫摋擫𢹿擣斅斸曥𣋋𦢈腪脥臗槫桱欍𣠲楇橯樤樠欓㰙㯤𣞻檭𣝕欘𣠩殢𣯴𣯩氭湋潕㵗澅𣿉𪷓𤅶濆灙𤁣瀃熓㷍爄熌爖熚熉㷿𤒎𤓩熡𤓎𤑳𤛮𤢟獩玁㺏瓕瓛𤳸癐𤸫㿗㿧皟麬䀉𥌃䀹𥊝瞤䁪䂎礒𥖅𥕥碙𥞵𥨐竚𥪂籅䉙籋篘𥵊𥸠䉲篸𥵃𥼽䊭𥽖𥿊緷綇綀繟緍縺緸𦂅䋿縎緰䌈𦃄䌋䌰縬繓䌖繏䌟䌝䌥繻䍽朥膢𦣎𦪽蓧䕳爇𦾟蘟𧕟䗿𧎈蠙蠀蠾𧔥䙱襰𧟀詀𧳟䞈買𧶔賬䝻賟贃𨇁躘𨄣𨅍𨈊𨈌䠱𨇞躝軉軗𨊻𨏠輄𨎮𨏥䢨𨣞𨣧𨢿𨣈𨤻鎷釳𨥛鈠鈋鈲鈯鉁龯銶鋉鍄𨧱錂鏆鎯鍮鎝𨫒鐄鏉鐎鐏𨮂䥩䦳𨳕𨳑閍閐䦘𨴗𨵩𨵸𨶀𨶏𨶲𨶮𨷲𨽏䧢䪏𩏪𩎢䪘䪗顂𩓣顃䫴颰𩗀䬞𩘹𩘀颷颾𩘺𩘝䬘䬝𩙈𩚛𩚥𩚵𩛆𩛩𩟐𩜦䭀䭃𩜇𩜵𩝔餸𩞄𩞦𩠴𩡣𩡺駎𩤊䮾駚𩢡䭿𩢾驋䮝𩥉駧𩢸駩𩢴𩣏𩣫駶𩣵𩣺䮠騔䮞驄騝騪𩤸𩤙䮫騟𩤲騚𩥄𩥑𩥇龭䮳𩧆䯤𩭙𩰀鬖𩯳𩰹𩳤𩴵魥𩵩𩵹鯶𩶱鮟𩶰鯄䲖鮸𩷰𩸃𩸦鯱䱙䱬䱰鱇𩽇䲰鳼𩿪𪀦鴲鴜𪁈鷨𪀾𪁖鵚𪂆𪃏𪃍鷔𪄕𪄆𪇳䴬麲麨䴴麳䵳𪔵𪘀𪘯𠿕凙㔋勣𧷎㓄𠬙唓㖮嚛𠽃噹嘺嘪噞嗹㗿嘳𡃄㘓𡃤𡂡嚽𡅯囒圞墲埬堚塿𡓁壣𧹈孇嬣嬻孾寠㞞屩崙𡸗輋巗𡹬㟺巊巘𡿖幝幩廬㢗廧𢍰彃徿𢤩㦞憸𢣐𢤿𢯷摐擟𢶒掚撊㨻㩋撧𢺳攋㪎曊膹梖櫅欐檵櫠欇𣜬欑毊霼濿溡𤄷𣽏㵾灒熂煇𤑹𤓌爥𤒻𤘀𤜆犞獊𤠮㺜猌瑽瓄瑻璝㻶𤬅畼𤳷痮𤷃㿖𤺔瘱盨睍眝矑矉𥏝𥖲礮𥗇𥜰𥜐䅐䅳𥢷䆉竱鴗𥶽䉑𥯤䉶𥴼簢簂䉬𥴨𥻦𩏷糺䊺紟䋃𥾯䋔絁絙絧絥繷繨纚𦀖綖絺䋦𦅇綟緤緮䋼𦃩縍繬縸縰繂𦅈繈繶纁纗䍤羵𦒀䎙𦔖聻𦟼𦡝𦧺艣𦱌蔿蒭蕽蕳葝蔯蕝薆藷䗅蠦蟜𧒯蟳蟂蟘䙔襗襓襘襀襵𧞫覼覛𧡴𧢄覹䚩𧭹訑訞訜詓諫𧦝𧦧䛄詑譊詷譑誂譨誺誫諣誋䛳誷𧩕誳諴諰諯謏諥謱謸𧩼謉謆謯𧫝譆𧬤譞𧭈譾豵貗贚䝭𧸘賝䞋贉贑䞓䟐䟆𧽯䟃䠆蹳蹻𨂐蹔𨇽𨆪𨇰𨇤軏軕轣軜軷軨軬𨎌軿𨌈輢輖輗輨輷輮𨍰轊轇轐轗轠遱鄟鄳醶釟釨鈇鈛鏦鈆𨥟鉔鉠𨪕銈銊鐈銁𨰋鉾鋠鋗𫒡錽錤鐪錜𨨛錝錥𨨢鍊鐼鍉𨰲鍒鎍䥯鎞鎙𨰃鏥䥗鏾鐇鐍𨬖𨭸𨭖𨮳𨯟鑴𨰥𨲳開閒閗閞𨴹閵䦯闑𨼳𩀨霣𩅙靧䪊鞾𩎖韠𩏂韛韝𩏠𩑔䪴䪾𩒎顗頫䫂䫀䫟頵𩔳𩓥顅𩔑願顣䫶䫻𩗓𩗴䬓飋𩟗飦䬧餦𩚩飵飶𩛌餫餔餗𩛡饠餧餬餪餵餭餱䭔䭑𩝽饘饟馯馼駃駞駊駤駫駻騃騉騊騄騠騜騵騴騱騻䮰驓驙驨鬠𩯁鱮魟鰑鱄魦魵𩶁䱁䱀鮅鮄鮤鮰鰤鮆鮯𩻮鯆鮿鮵䲅𩸄鯬𩸡䱧鯞鰋鯾鰦鰕鰫鰽𩻗𩻬鱊鱢𩼶鱲鳽鳷鴀鴅鴃鸗𩿤鴔鸋鴥鴐鵊鴮𪀖鵧鴳鴽鶰䳜鵟䳤鶭䳢鵫鵰鵩鷤鶌鶒鶦鶗𪃧䳧𪃒䳫鷅𪆷鷐鷩𪅂鷣鷷䴋𪉸麷䴱𪌭䴽𪍠䵴𪓰䶕齧齩𫜦齰齭齴𪙏齾龓䶲㑮𠐊㛝㜐媈嬦𡟫婡嬇孆孄嶹𦠅潣澬㶆灍爧爃𤛱㹽珼璾𤩂璼璊𥢶絍綋綡緟𦆲䖅䕤訨詊譂誴䜖䡐䡩䡵𨞺𨟊釚釲鈖鈗銏鉝鉽鉷䤤銂鐽𨧰𨩰鎈䥄鑉閝韚頍𩖰䫾䮄騼𩦠𩵦魽䱸鱆𩿅齯僤𣍐𪋿噁㘔塸埨𡑍墠娙㠣嵽廞彄暐晛梜櫍澫浿漍熰燖燀瓅璗璕礐𥗽篢紃紞絪綎綄綪綝綧縯纆纕蔄䓣蘋虉蝀訏詝諓詪諲諟譓軝輶鄩醲釴錀鋹釿鉥鉮鑪鉊鉧𨧀鋐錞𨨏鍭鎓鏏鏚䥕𨭎𨭆鏻鐩闉隑隮隤頔頠駓駉駪駼騑騞驎鮈鮀鮠鮡鯻鰊鱀鰶鱚鵏鶠鸑鶱鷟鷭鷿齘齮齼繐菕譅鋂鑀𪈼";
  let _s2t = null;
  const S2T_PH = [['之后','之後'],['以后','以後'],['然后','然後'],['最后','最後'],['后来','後來'],['前后','前後'],['随后','隨後'],['背后','背後'],['后续','後續'],['落后','落後'],['后市','後市'],['頭发','頭髮'],['理发','理髮'],['几乎','幾乎'],['几个','幾個'],['几天','幾天'],['几年','幾年'],['只有','只有']];
  const toTrad = s => { if (!s) return s; if (!_s2t) { _s2t = new Map(); const t = [...S2T_T]; [...S2T_S].forEach((c, i) => _s2t.set(c, t[i])); }
    for (const [a, b] of S2T_PH) s = s.split(a).join(b); s = s.replace(/(\d)\s*万/g, '$1 萬'); return [...s].map(c => _s2t.get(c) || c).join(''); };
  const TOUCH = () => window.matchMedia && matchMedia('(pointer:coarse)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const bigrams = s => { s = String(s).replace(/[\s，。？！、,.?!]/g, ''); const o = new Set(); for (let i = 0; i < s.length - 1; i++) o.add(s.substr(i, 2)); return o; };

  const W = {
    opt: {}, rag: true, cmp: false, busy: false, history: [], asked: [], cache: null, opened: false, log: [], tester: '',
    init(opt) {
      this.opt = Object.assign({ endpoint: '', cache: null, title: '林教授', subtitle: '台股歷史顧問', timeoutMs: 45000, greeting:
        '你好，我是林教授。台股的歷史、制度和名詞，都可以問我。\n右上方的開關可以決定我要不要「先查史料再回答」。\n（我只談歷史與制度，不預測股價、不推薦個股。）' }, opt || {});
      const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      const root = this.root = document.createElement('div'); root.className = 'lw-root';
      root.innerHTML = `
        <button class="lw-fab" aria-label="請教林教授"><div class="lw-bubble">我是 <b>林教授</b><br>想問台股歷史嗎？</div><div class="lw-avatar">${AVATAR}</div></button>
        <div class="lw-panel" role="dialog" aria-label="林教授">
          <div class="lw-head"><div class="lw-avatar">${AVATAR}</div><div class="lw-title"><b>${esc(this.opt.title)}</b><small>${esc(this.opt.subtitle)}</small></div><button class="lw-hbtn lw-mbtn" aria-label="測試選單" title="測試選單">⋯</button><button class="lw-x" aria-label="關閉">×</button></div>
          <div class="lw-menu"><label>測試者名稱（寫進匯出檔）</label><input class="lw-tester" maxlength="20" placeholder="例如：翔鈞"><button class="lw-exp">⬇ 匯出測試紀錄（CSV）</button><button class="lw-clr">🗑 清除紀錄</button><div class="cnt"></div></div>
          <div class="lw-mode"><label class="lw-switch"><input type="checkbox" checked><span class="lw-slider"></span></label>
            <div class="lw-mtxt"><b>史料檢索（RAG）：<span class="lw-state">開</span></b><span class="lw-desc"></span></div></div>
          <div class="lw-cmp"><label><input type="checkbox" class="lw-cmpb"> <b>並排對比</b>：同一題同時問「無 RAG」與「有 RAG」</label></div>
          <div class="lw-msgs"></div><div class="lw-chips"></div>
          <div class="lw-in"><textarea rows="1" maxlength="200" placeholder="輸入您的問題…"></textarea><button class="lw-send" aria-label="送出">➤</button></div>
          <div class="lw-foot">AI 生成內容，僅供學習，不構成投資建議。</div>
        </div>`;
      document.body.appendChild(root);
      const $ = s => root.querySelector(s);
      this.$msgs = $('.lw-msgs'); this.$ta = $('textarea'); this.$send = $('.lw-send'); this.$chips = $('.lw-chips');
      this.$sw = $('.lw-switch input');
      $('.lw-fab').onclick = () => this.open(); $('.lw-x').onclick = () => this.close();
      if (window.visualViewport) { const f = () => this.fitVV(); visualViewport.addEventListener('resize', f); visualViewport.addEventListener('scroll', f); }
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && this.root.classList.contains('open')) this.close(); });
      this.$sw.onchange = () => { this.rag = this.$sw.checked; this.syncMode(); this.sys(this.rag ? '已開啟史料檢索：回答會附上史料與出處。' : '已關閉史料檢索：模型憑記憶回答，沒有史料可核對。'); };
      this.$send.onclick = () => this.send();
      this.$ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); this.send(); } });
      ['keyup', 'keypress'].forEach(t => this.$ta.addEventListener(t, e => e.stopPropagation()));
      this.$cmp = $('.lw-cmpb'); this.$menu = $('.lw-menu'); this.$cnt = $('.lw-menu .cnt'); this.$tester = $('.lw-tester');
      try { this.log = JSON.parse(localStorage.getItem('lw_log') || '[]'); this.tester = localStorage.getItem('lw_tester') || ''; } catch (e) { }
      this.$tester.value = this.tester; this.$tester.oninput = () => { this.tester = this.$tester.value; this.save(); };
      ['keydown', 'keyup', 'keypress'].forEach(t => this.$tester.addEventListener(t, e => e.stopPropagation()));
      $('.lw-mbtn').onclick = () => { this.$menu.classList.toggle('show'); this.cnt(); };
      $('.lw-exp').onclick = () => this.exportCsv();
      $('.lw-clr').onclick = () => { if (this.log.length && confirm('確定清除全部 ' + this.log.length + ' 筆測試紀錄？')) { this.log = []; this.save(); this.cnt(); } };
      this.$cmp.onchange = () => { this.cmp = this.$cmp.checked; this.root.querySelector('.lw-switch').classList.toggle('dis', this.cmp);
        this.sys(this.cmp ? '並排對比已開啟：每個問題會同時問兩種模式（不帶前文），請替回答評分。' : '並排對比已關閉。'); };
      this.syncMode(); this.bot(this.opt.greeting);
      EXAMPLES.forEach(q => { const c = document.createElement('button'); c.className = 'lw-chip'; c.textContent = q; c.onclick = () => this.send(q); this.$chips.appendChild(c); });
      if (this.opt.cache) fetch(this.opt.cache).then(r => r.json()).then(j => this.cache = j).catch(() => {});
      if (this.opt.endpoint) fetch(this.opt.endpoint).catch(() => {});   // 喚醒後端（冷啟動）
      return this;
    },
    syncMode() {
      this.root.querySelector('.lw-state').textContent = this.rag ? '開' : '關';
      this.root.querySelector('.lw-desc').textContent = this.rag ? '先查史料庫，只依史料回答並標註出處' : '不查史料，模型憑記憶回答（可能出錯）';
    },
    open() { this.root.classList.add('open'); this.opened = true; this.fitVV(); if (!TOUCH()) this.$ta.focus(); this.opt.onOpen && this.opt.onOpen(); },
    fitVV() { const v = window.visualViewport; if (!v) return; this.root.style.setProperty('--lw-vvh', v.height + 'px'); this.root.style.setProperty('--lw-vvt', v.offsetTop + 'px'); },
    close() { this.root.classList.remove('open'); this.opt.onClose && this.opt.onClose(); },
    scroll() { this.$msgs.scrollTop = this.$msgs.scrollHeight; },
    add(cls, html) { const d = document.createElement('div'); d.className = 'lw-m ' + cls; d.innerHTML = html; this.$msgs.appendChild(d); this.scroll(); return d; },
    sys(t) { return this.add('sys', esc(t)); }, bot(t) { return this.add('bot', esc(t)); },
    async getAns(q, rag, hist) {
      try { const r = await this.ask(q, rag, hist); return r.code === 'rate' ? { r, rate: true } : { r, cached: false }; }
      catch (e) {
        const r = this.fromCache(q, rag);
        return r ? { r, cached: true } : { r: { ok: false, error: '現在連不到史料室（' + (e.message || e) + '）。可以點下方範例題，播放預先錄好的回答。' }, cached: true, fail: true };
      }
    },
    async send(q) {
      q = (q || this.$ta.value).trim(); if (!q || this.busy) return;
      this.$ta.value = ''; this.$chips.style.display = 'none'; this.asked.push(q); this.$msgs.querySelectorAll('.lw-sugg').forEach(e => e.remove()); this.add('me', esc(q));
      this.busy = true; this.$send.disabled = true;
      const wait = this.add('bot', '<span class="lw-dots"><span></span><span></span><span></span></span>');
      if (this.cmp) {
        const [a, b] = await Promise.all([this.getAns(q, false, []), this.getAns(q, true, [])]);
        wait.remove(); this.busy = false; this.$send.disabled = false;
        if (a.rate || b.rate) this.busyNote(); else for (const x of [a, b]) this.show(q, x);
        if (a.fail || b.fail || a.rate || b.rate) this.$chips.style.display = '';
      } else {
        const x = await this.getAns(q, this.rag, this.history);
        wait.remove(); this.busy = false; this.$send.disabled = false;
        if (x.rate) this.busyNote(); else this.show(q, x);
        if (x.fail || x.rate) this.$chips.style.display = ''; else if (x.cached) this.$chips.style.display = '';
        if (x.r.ok) { this.history.push({ role: 'user', content: q }, { role: 'assistant', content: x.r.answer }); this.history = this.history.slice(-8); }
      }
      if (TOUCH()) this.$ta.blur(); else this.$ta.focus();
    },
    async ask(q, rag, hist) {
      if (!this.opt.endpoint) throw new Error('未設定 endpoint');
      const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), this.opt.timeoutMs);
      try {
        const res = await fetch(this.opt.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: ctl.signal,
          body: JSON.stringify({ question: q, use_rag: rag, history: hist }) });
        const j = await res.json();
        if (!j.ok && j.code !== 'rate') throw new Error(j.error || '伺服器錯誤');
        if (j.answer) j.answer = toTrad(j.answer);
        return j;
      } finally { clearTimeout(tm); }
    },
    fromCache(q, rag) {   // 預存回答（Colab 實驗的真實輸出）：找最相近的題目
      if (!this.cache) return null;
      const qs = bigrams(q); let best = null, bs = 0;
      for (const [id, v] of Object.entries(this.cache)) {
        const t = bigrams(v.question); let n = 0; qs.forEach(g => { if (t.has(g)) n++; });
        const s = n / Math.max(1, Math.min(qs.size, t.size)); if (s > bs) { bs = s; best = v; }
      }
      if (!best || bs < 0.6) return null;
      const ans = rag ? best.rag : best.no_rag; if (!ans) return null;
      return { ok: true, mode: rag ? 'rag' : 'no_rag', answer: ans, cards: rag ? (best.cards || []) : [], model: best.model || 'cached' };
    },
    busyNote() {   // 限速（自家每分鐘上限或 Groq 429）：用林教授的口吻請玩家稍等，並把範例題叫出來
      this.add('bot', '林教授忙不過來，請稍等一分鐘再問 🙏<br><span style="opacity:.75;font-size:12.5px">這段時間可以先點下方的範例題，看看預先錄好的回答。</span>');
      const ph = this._ph = this._ph || this.$ta.placeholder; let s = 60;
      clearInterval(this._cd); this._cd = setInterval(() => { s--; this.$ta.placeholder = s > 0 ? `林教授喝口茶中…約 ${s} 秒後可以再問` : ph; if (s <= 0) clearInterval(this._cd); }, 1000);
    },
    show(q, x) {
      const r = x.r;
      if (!r.ok) { this.add('bot', esc(r.error || '發生錯誤')); return; }
      const el = this.render(r, x.cached);
      const entry = { t: new Date().toISOString(), tester: this.tester, q, mode: r.mode, answer: r.answer, cards: (r.cards || []).map(c => c.id).join(' '), model: r.model || '', cached: !!x.cached, rating: '' };
      this.log.push(entry); this.save(); this.cnt();
      const rt = document.createElement('div'); rt.className = 'lw-rate'; rt.innerHTML = '<i>評分：</i>' + ['正確', '部分正確', '錯誤／編造', '正確拒答'].map(t => `<button>${t}</button>`).join('');
      rt.querySelectorAll('button').forEach(bn => bn.onclick = () => { const on = bn.classList.contains('on'); rt.querySelectorAll('button').forEach(o => o.classList.remove('on')); if (!on) bn.classList.add('on'); entry.rating = on ? '' : bn.textContent; this.save(); });
      el.appendChild(rt);
      if (!this.cmp || r.mode === 'rag') this.suggest(el, q, r);
      this.scroll();
    },
    suggest(el, q, r) {   // 建議下一題：優先找和這次史料卡重疊的題目（都是題庫裡確認史料能回答的問題）
      const seen = this.asked.map(bigrams), same = t => seen.some(a => { let n = 0; a.forEach(g => { if (t.has(g)) n++; }); return n / Math.max(1, Math.min(a.size, t.size)) >= 0.6; });
      const pool = this.cache ? Object.values(this.cache).filter(v => v.level !== '超出範圍') : EXAMPLES.map(question => ({ question, cards: [] }));
      const ids = (r.cards || []).map(c => c.id), qb = bigrams(q);
      const scored = pool.filter(v => !same(bigrams(v.question))).map(v => {
        const cs = (v.cards || []).map(c => c.id); let s = 0;
        cs.forEach((c, i) => { const j = ids.indexOf(c); if (j >= 0) s += (4 - i) * (4 - j); });
        if (!ids.length) { const t = bigrams(v.question); qb.forEach(g => { if (t.has(g)) s += 1; }); }
        return { q: v.question, s: s + Math.random() * 0.5 };
      }).sort((a, b) => b.s - a.s).slice(0, 3);
      if (!scored.length) return;
      const box = document.createElement('div'); box.className = 'lw-sugg'; box.innerHTML = '<i>可以接著問：</i>';
      scored.forEach(x => { const b = document.createElement('button'); b.className = 'lw-chip'; b.textContent = x.q; b.onclick = () => this.send(x.q); box.appendChild(b); });
      el.appendChild(box);
    },
    render(r, cached) {
      const rag = r.mode === 'rag', ids = new Set((r.cards || []).map(c => c.id));
      let html = `<span class="lw-tag ${rag ? 'rag' : 'no'}">${rag ? '史料檢索 RAG' : '無 RAG（憑記憶）'}</span>` + (cached ? '<span class="lw-tag cache">預存回答</span>' : '') + '<br>';
      html += esc(r.answer).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/【([A-D]\d+b?)】/g, (m, id) => ids.has(id) ? `<span class="lw-cid" data-id="${id}">【${id}】</span>` : m);
      if (rag && r.cards && r.cards.length) {
        html += `<details class="lw-cards"><summary>查看史料卡（${r.cards.length}）</summary>` + r.cards.map(c => {
          const srcs = (c.sources || []).slice(0, 3).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join('、');
          const full = c.text || '';
          return `<div class="lw-card" data-id="${c.id}"><h4><em>【${c.id}】</em>${esc(c.title)}</h4><div class="meta">${esc(c.year)}・<span class="st-${c.status}">${esc(c.status_label || '')}</span></div>` +
            (full ? `<div class="txt" title="點一下展開／收合">${esc(full)}</div>` : '') + (srcs ? `<div class="meta">出處：${srcs}</div>` : '') + '</div>';
        }).join('') + '</details>';
      } else if (rag) html += '<div class="lw-cards"><span style="color:var(--lw-dim);font-size:12px">這次沒有檢索到相關史料。</span></div>';
      const el = this.add('bot', html);
      el.querySelectorAll('.lw-cid').forEach(b => b.onclick = () => { const d = el.querySelector('details'); if (d) d.open = true;
        el.querySelectorAll('.lw-card').forEach(c => c.classList.toggle('hl', c.dataset.id === b.dataset.id)); const t = el.querySelector(`.lw-card[data-id="${b.dataset.id}"]`); t && t.scrollIntoView({ block: 'nearest' }); });
      el.querySelectorAll('.lw-card .txt').forEach(t => t.onclick = () => t.classList.toggle('full'));
      return el;
    },
    save() { try { localStorage.setItem('lw_log', JSON.stringify(this.log)); localStorage.setItem('lw_tester', this.tester); } catch (e) { } },
    cnt() { this.$cnt.textContent = '已記錄 ' + this.log.length + ' 筆；已評分 ' + this.log.filter(x => x.rating).length + ' 筆'; },
    exportCsv() {
      const cols = [['t', '時間'], ['tester', '測試者'], ['q', '問題'], ['mode', '模式'], ['answer', '回答'], ['cards', '檢索史料'], ['model', '模型'], ['cached', '預存回答'], ['rating', '評分']];
      const q = v => '"' + String(v).replace(/"/g, '""') + '"';
      const rows = [cols.map(c => c[1]).join(',')].concat(this.log.map(e => cols.map(c => q(c[0] === 'mode' ? (e.mode === 'rag' ? '有RAG' : '無RAG') : c[0] === 'cached' ? (e.cached ? '是' : '否') : e[c[0]])).join(',')));
      const blob = new Blob(['\ufeff' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'lin_professor_test_log.csv'; document.body.appendChild(a); a.click(); a.remove();
    }
  };
  window.LinWidget = W;
})();
