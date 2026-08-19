const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const intro=$('#intro');

// First-visit cinematic intro: particles build N, then EXORA, then reveal the site through a particle field.
function seedIntroParticles(){
  const root=$('#introParticles'); if(!root)return;
  root.innerHTML='';
  for(let i=0;i<190;i++){
    const p=document.createElement('i');p.className='intro-particle';
    const angle=Math.random()*Math.PI*2, radius=120+Math.random()*Math.min(innerWidth,innerHeight)*.42;
    p.style.setProperty('--tx',`${Math.cos(angle)*radius}px`);
    p.style.setProperty('--ty',`${Math.sin(angle)*radius}px`);
    p.style.setProperty('--sx',`${(Math.random()-.5)*innerWidth*1.05}px`);
    p.style.setProperty('--sy',`${(Math.random()-.5)*innerHeight*1.05}px`);
    p.style.animationDelay=`${(Math.random()*1.1).toFixed(2)}s`;
    root.appendChild(p);
  }
}
let introBusy=false;
function finishIntro(){
  if(!intro)return;
  intro.classList.add('done');
  document.body.classList.add('intro-ready');
  document.body.classList.remove('intro-running');
  intro.setAttribute('aria-hidden','true');
  // Hard-hide after the fade so no stale fullscreen layer can block the page.
  setTimeout(()=>{ intro.style.display='none'; intro.style.pointerEvents='none'; }, 850);
  introBusy=false;
}
function runIntro(){
  if(!intro || introBusy)return;
  introBusy=true;
  intro.style.display='grid';
  intro.style.opacity='1';
  intro.style.visibility='visible';
  intro.style.pointerEvents='auto';
  seedIntroParticles();
  intro.classList.remove('done','site-build');
  document.body.classList.add('intro-running');
  document.body.classList.remove('intro-ready');
  intro.setAttribute('aria-hidden','false');
  const status=$('#introStatus');
  const set=(text)=>{if(status)status.textContent=text;};
  set('INITIALIZING');
  setTimeout(()=>set('COLLECTING PARTICLES'),650);
  setTimeout(()=>set('BUILDING N'),1450);
  setTimeout(()=>set('ASSEMBLING EXORA'),2450);
  setTimeout(()=>{ intro.classList.add('site-build'); set('BUILDING WORKSPACE'); },3550);
  setTimeout(()=>set('READY'),4700);
  setTimeout(finishIntro,5600);
}
function startIntroEveryEntry(){
  introBusy=false;
  if(intro){ intro.style.display='grid'; intro.style.opacity='1'; intro.style.visibility='visible'; intro.style.pointerEvents='auto'; intro.classList.remove('done'); }
  document.body.classList.remove('intro-ready');
  document.documentElement.classList.add('reveal-ready');
  requestAnimationFrame(()=>requestAnimationFrame(runIntro));
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', startIntroEveryEntry, {once:true});
else startIntroEveryEntry();
window.addEventListener('pageshow',e=>{if(e.persisted)startIntroEveryEntry();});
window.addEventListener('error',()=>{ if(intro && intro.style.display!=='none') finishIntro(); });
window.addEventListener('unhandledrejection',()=>{ if(intro && intro.style.display!=='none') finishIntro(); });
// Safety: an interrupted timer can never leave the full-screen intro forever.
setTimeout(()=>{ if(intro && intro.style.display!=='none') finishIntro(); },7500);

// Smooth section navigation with direction-aware motion.
const navLinks=$$('.nav-link');
const navSweep=$('#navSweep');
const order=['top','experience','features','faq','download'];
let lastY=window.scrollY;
function scrollToTarget(id){
  const target=document.getElementById(id); if(!target)return;
  const current=window.scrollY+window.innerHeight*0.28;
  const targetY=target.getBoundingClientRect().top+window.scrollY-82;
  const dir=targetY>=current?'down':'up';
  navSweep?.classList.remove('up','down','run');
  void navSweep?.offsetWidth;
  if(navSweep){navSweep.classList.add(dir,'run');setTimeout(()=>navSweep.classList.remove('run'),520)}
  window.scrollTo({top:Math.max(0,targetY),behavior:'smooth'});
  navLinks.forEach(a=>a.classList.toggle('active',a.dataset.target===id));
}
navLinks.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();scrollToTarget(a.dataset.target)}));
window.addEventListener('scroll',()=>{lastY=window.scrollY;const pos=lastY+window.innerHeight*.35;let best='top',dist=Infinity;order.forEach(id=>{const el=document.getElementById(id);if(!el)return;const d=Math.abs(el.getBoundingClientRect().top+window.scrollY-pos);if(d<dist){dist=d;best=id}});navLinks.forEach(a=>a.classList.toggle('active',a.dataset.target===best));},{passive:true});

// Demo interface interactions.
const demoNotice=$('#demoNotice');
$$('.demo-tab').forEach(tab=>tab.addEventListener('click',()=>{
  $$('.demo-tab').forEach(t=>t.classList.remove('active'));tab.classList.add('active');
  const v=tab.dataset.view;const c=$('#demoContent');
  const views={
    overview:[activeLanguage==='en'?'WORKSPACE':'РАБОЧЕЕ ПРОСТРАНСТВО','Всё важное — перед глазами.','8 проектов · 5 игр · 3 файла · 42 запуска'],
    projects:['МОИ ПРОЕКТЫ','Категории и быстрый запуск.','Игры · HTML · Будущие · Фото · Свои файлы'],
    stats:['СТАТИСТИКА','18 ч 24 мин в проектах.','42 запуска · 3 избранных · 8 проектов'],
    settings:['НАСТРОЙКИ','Локальный профиль и параметры.','Профиль, motion и поведение рабочего пространства']
  };
  const d=views[v]||views.overview;c.innerHTML=`<div class="demo-view glass-inner"><div class="demo-hero"><small>${d[0]}</small><h3>${d[1]}</h3><p>${d[2]}</p></div></div>`;
  if(demoNotice)demoNotice.textContent='Раздел переключён: '+tab.textContent;
}));
$$('.demo-cards button').forEach(btn=>btn.addEventListener('click',()=>{if(demoNotice)demoNotice.textContent='Выбран проект: '+btn.dataset.project+' · здесь открывается боковая панель проекта.';}));
let favored=false;$('.fav-star')?.addEventListener('click',e=>{favored=!favored;e.currentTarget.textContent=favored?'★':'☆';e.currentTarget.style.color=favored?'#ffd86a':''});
$('#demoSearch')?.addEventListener('input',e=>{$('#searchResult').textContent=e.target.value?`Найдено: ${Math.max(1,8-e.target.value.length%4)} результата`:'8 результатов'});

// FAQ micro-interactions.
$$('.faq details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)$$('.faq details').filter(x=>x!==d).forEach(x=>x.removeAttribute('open'));}));

// Tilt interaction.
$$('[data-tilt]').forEach(el=>{el.addEventListener('pointermove',e=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(1100px) rotateY(${x*4}deg) rotateX(${-y*4}deg) translateY(-2px)`});el.addEventListener('pointerleave',()=>el.style.transform='')});
try{
  if('IntersectionObserver' in window){
    document.documentElement.classList.add('reveal-ready');
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.10});
    $$('.reveal').forEach(x=>observer.observe(x));
  }else{
    $$('.reveal').forEach(x=>x.classList.add('in'));
  }
}catch(err){
  $$('.reveal').forEach(x=>x.classList.add('in'));
}

// Language transition + complete page translation. Works with mouse, touch and keyboard.
const langBtn=$('#langBtn'), languageTransition=$('#languageTransition'), languageTransitionText=$('#languageTransitionText');
let languageLock=false;
let activeLanguage=document.documentElement.lang==='en'?'en':'ru';
const translationMap={
  'Интерес':'Interest','Возможности':'Features','Интерфейс':'Interface','FAQ':'FAQ','Скачать':'Download','Скачать Nexora':'Download Nexora','Посмотреть возможности':'Explore features','Посмотреть интерфейс':'Explore interface',
  'WINDOWS DESKTOP WORKSPACE · NEXORA 2.0':'WINDOWS DESKTOP WORKSPACE · NEXORA 2.0','Твои файлы.':'Your files.','Твои проекты.':'Your projects.','Твой интерфейс.':'Your interface.',
  'Nexora объединяет проекты, игры, приложения, сайты, документы и собственные файлы в одном локальном рабочем пространстве.':'Nexora unifies projects, games, apps, websites, documents and custom files in one local workspace.',
  'Локально':'Local','Без облака':'No cloud','Главное':'Home','Мои проекты':'My projects','Все проекты':'All projects','HTML и сайты':'HTML & websites','Игры':'Games','Будущие проекты':'Upcoming','Фотографии':'Photos','Свои файлы':'Custom files','Избранное':'Favorites','Недавнее':'Recent','Статистика':'Statistics','Настройки':'Settings',
  'ОБЗОР':'OVERVIEW','Ваше рабочее пространство':'Your workspace','● ONLINE':'● ONLINE','Проектов':'Projects','Игр':'Games','Файла':'Files','Активность':'Activity','Игра':'Game','Приложение':'App','ОБЗОР':'OVERVIEW','ПОСЛЕДНИЕ ДЕЙСТВИЯ':'RECENT ACTIVITY','Добавлен проект':'Project added','сегодня':'today','Запущен Minecraft':'Minecraft launched','вчера':'yesterday','ВЫБРАННЫЙ ПРОЕКТ':'SELECTED PROJECT','локальный проект':'local project','ЗАПУСКОВ':'LAUNCHES','ВРЕМЯ':'TIME','Запустить':'Launch',
  '01 · ИДЕЯ':'01 · IDEA','Не просто проводник.':'Not just a file explorer.','Локальное рабочее пространство.':'A local workspace.','Nexora не пытается заменить Windows. Она даёт удобный слой организации поверх привычных файлов и приложений — с проектами, категориями, быстрым запуском и персонализацией.':'Nexora does not try to replace Windows. It adds a better organization layer over familiar files and apps — with projects, categories, quick launch and personalization.','Добавь':'Add','Собери в библиотеке игры, приложения, HTML-проекты, документы, фотографии и собственные файлы.':'Collect games, apps, HTML projects, documents, photos and custom files in one library.','Организуй':'Organize','Используй категории, поиск, избранное, недавнее и историю действий.':'Use categories, search, favorites, recents and activity history.','Настрой':'Customize','Темы, профиль, анимации и собственная цветовая схема.':'Themes, profile, motion and custom colors.','Запусти':'Launch','Проект → Launch. А состояние запуска отображается честно: успех или ошибка.':'Project → Launch. The launch state clearly reports success or error.',
  '02 · ВОЗМОЖНОСТИ':'02 · FEATURES','Всё, ради чего существует Nexora.':'Everything Nexora is built for.','Не один эффектный экран, а набор функций, который работает вместе.':'Not one flashy screen, but a set of features designed to work together.','Библиотека проектов':'Project library','Один центр для игр, приложений, сайтов, HTML, будущих проектов, фотографий и собственных файлов.':'One center for games, apps, websites, HTML, upcoming ideas, photos and custom files.','Поиск':'Search','Вводи название — demo мгновенно фильтрует проекты.':'Type a name — the demo filters projects instantly.','Например, Minecraft':'For example, Minecraft','8 результатов':'8 results','Избранное':'Favorites','Звезда на карточке сохраняет проект в быстрый список.':'A star on a card saves a project to quick access.','Сохраняй важное в один клик':'Save what matters in one click','Недавнее и история':'Recent & history','Добавленные проекты и последние действия всегда рядом.':'Recently added projects and recent actions are always nearby.','Запущена игра':'Game launched','Создан TXT':'TXT created','Статистика':'Statistics','Общее время, запуски, избранные и активность.':'Total time, launches, favorites and activity.','Файлы и TXT':'Files & TXT','Создавай и редактируй текстовые файлы прямо в своём рабочем пространстве.':'Create and edit text files right inside your workspace.',
  '06 · СЦЕНАРИЙ':'06 · WORKFLOW','Как выглядит один обычный день.':'What an ordinary day looks like.','Добавить → организовать → настроить → запустить. Без лишних переходов.':'Add → organize → customize → launch. No unnecessary detours.','Игра, приложение, HTML, документ или свой файл.':'Game, app, HTML, document or custom file.','Категория, избранное, поиск, недавнее.':'Category, favorite, search, recent.','Тема, анимация, профиль и своё оформление.':'Theme, motion, profile and personalization.','Одна карточка — одно понятное действие.':'One card — one clear action.',
  '07 · NEXORA 2.0':'07 · NEXORA 2.0','Большое обновление':'A major update','для ежедневной работы.':'for everyday work.','Вторая версия сосредоточена не на одной функции, а на общем ощущении рабочего пространства: понятнее библиотека, больше контроля, больше персонализации и больше motion.':'Version 2.0 focuses on the overall workspace experience: clearer library, more control, more personalization and more motion.','Новый UX':'New UX','Расширенная персонализация':'Expanded personalization','Гибкий интерфейс':'Flexible interface','Создание TXT':'TXT creation','Живой фон':'Live background','Состояние запуска':'Launch state',
  '08 · КАТЕГОРИИ':'08 · CATEGORIES','Одна библиотека.':'One library.','Разные способы работать.':'Different ways to work.','Категории помогают сохранить порядок даже тогда, когда библиотека становится большой.':'Categories keep the library organized as it grows.','Единый обзор':'Unified overview','Локальные веб-проекты':'Local web projects','Быстрый запуск':'Quick launch','Идеи и планы':'Ideas & plans','Визуальные материалы':'Visual materials','Локальные объекты':'Local objects',
  '09 · ЗАПУСК':'09 · LAUNCH','Приятная анимация —':'Smooth motion —','не вместо действия.':'not instead of action.','Launch-анимация Nexora — это слой обратной связи: приложение показывает, что именно происходит с выбранным проектом.':'Nexora launch animation is feedback: it shows what is actually happening with the selected project.','Выбран':'Selected','Проект найден':'Project found','Подготовка':'Preparing','Проверка пути':'Checking path','Запуск':'Launching','Передача в систему':'Handing off to system','Готово':'Ready','Процесс стартовал':'Process started',
  '10 · ПРОФИЛЬ И СОСТОЯНИЕ':'10 · PROFILE & STATUS','ЛОКАЛЬНЫЙ ПРОФИЛЬ':'LOCAL PROFILE','Имя и аватар хранятся локально и помогают персонализировать рабочее пространство.':'Your name and avatar stay local and personalize the workspace.','Избранное':'Favorites',
  '11 · FAQ':'11 · FAQ','Вопросы, которые':'Questions people','обычно задают перед установкой.':'usually ask before installing.','Никаких маркетинговых загадок — только понятные ответы про Nexora 2.0.':'No marketing riddles — just clear answers about Nexora 2.0.',
  'Что вообще делает Nexora?':'What does Nexora actually do?','Это облачная система?':'Is it a cloud system?','Можно ли полностью изменить внешний вид?':'Can the interface be customized?','Что появилось именно в версии 2.0?':'What is new in version 2.0?','Почему настоящий EXE запускается из приложения, а не с сайта?':'Why does the real EXE launch from the app, not the website?','Что происходит с моими данными?':'What happens to my data?','Можно ли хранить обычные файлы?':'Can I store regular files?','Есть ли избранное?':'Is there favorites?','Для чего нужна статистика?':'What is statistics for?','Можно ли работать с HTML?':'Can I work with HTML?','Что такое недавние проекты?':'What are recent projects?','Зачем нужен профиль?':'Why have a profile?',
  'Понятные правила.':'Clear rules.','Локальный продукт.':'A local product.','На сайте есть пользовательское соглашение и описание подхода Nexora к локальной работе.':'The site includes a user agreement and explains Nexora’s local-first approach.','Открыть пользовательское соглашение':'Open user agreement',
  'Готово к следующему уровню рабочего пространства?':'Ready for the next level of workspace?','Скачай установщик Nexora и попробуй локальную библиотеку проектов, быстрый запуск, темы и motion.':'Download Nexora and try the local project library, quick launch, themes and motion.','Установщик: downloads/Nexora-Setup.exe':'Installer: downloads/Nexora-Setup.exe','готово к загрузке':'ready to download',
  'Остальное ты увидишь в приложении.':"You'll see the rest in the app.",'Возможности':'Features','О Nexora':'About Nexora','Пользовательское соглашение':'User agreement','Твои файлы. Твои проекты. Твой интерфейс.':'Your files. Your projects. Your interface.'
};
const extraTranslations={'24ч': '24h', 'Игра · локальный проект': 'Game · local project', '18 ч 24 мин': '18 h 24 min', 'Приложения': 'Apps', 'Файлы': 'Files', '8 проектов': '8 projects', 'Найдено в библиотеке': 'Found in library', '2 дня назад': '2 days ago', 'Добавить': 'Add', 'Организовать': 'Organize', 'Настроить': 'Customize', 'Главная, мои проекты, избранное, недавнее и статистика собраны в единой боковой навигации.': 'Home, my projects, favorites, recents and statistics are gathered in one side navigation.', 'Персонализация': 'Personalization', 'Цвет, профиль и motion-настройки делают рабочее пространство узнаваемым и удобным для ежедневной работы.': 'Color, profile and motion settings make the workspace recognizable and comfortable for daily work.', 'Главное содержимое остаётся впереди, а второстепенные области не мешают работе и не перегружают экран.': 'The main content stays in front while secondary areas stay out of the way.', 'Небольшие заметки и текстовые материалы можно создавать внутри привычного рабочего пространства.': 'Small notes and text materials can be created inside the familiar workspace.', 'Фон становится частью интерфейса: глубина, световые пятна, линии, волны и мягкие частицы.': 'The background becomes part of the interface: depth, light fields, lines, waves and soft particles.', 'Launch-анимация показывает реальное состояние действия, а не просто таймер ради эффекта.': 'Launch animation shows the actual action state instead of a timer used only for effect.', 'Будущие': 'Upcoming', 'Запусков': 'Launches', '18ч 24м': '18h 24m', 'Nexora объединяет игры, приложения, сайты, HTML-проекты, документы, фотографии и свои файлы в одном локальном рабочем пространстве — с поиском, категориями, избранным, недавним и быстрым запуском.': 'Nexora unifies games, apps, websites, HTML projects, documents, photos and custom files in one local workspace — with search, categories, favorites, recents and quick launch.', 'Нет. Nexora задумана как локальное Windows desktop-приложение. Этот сайт — только официальная презентация продукта и его интерфейса.': 'No. Nexora is designed as a local Windows desktop app. This site is only the official product presentation and interface showcase.', 'Да. В Nexora есть 20 встроенных тем и отдельный режим своей темы, где можно настроить основной цвет, второй цвет и фон.': 'Yes. Nexora has 20 built-in themes and a custom-theme mode where you can tune the primary color, secondary color and background.', 'Новый UX, расширенная персонализация, профили, темы, собственная тема, motion-анимации, живой фон, создание TXT и улучшенная работа с библиотекой.': 'New UX, expanded personalization, profiles, themes, custom theme, motion animation, live background, TXT creation and improved library workflow.', 'Потому что запуск локальных программ — системная функция desktop-клиента. Браузерный сайт не должен притворяться файловым менеджером Windows.': 'Because launching local programs is a desktop-client system function. A browser site should not pretend to be the Windows file manager.', 'Концепция Nexora — локальная работа. Пользовательское соглашение описывает назначение продукта и границы функций отдельно от демонстрационного сайта.': 'Nexora is local-first. The user agreement explains the product scope and boundaries separately from this demo site.', 'Да. Nexora рассчитана на работу с собственными файлами, документами, фотографиями и другими локальными объектами.': 'Yes. Nexora is designed to work with custom files, documents, photos and other local objects.', 'Да. Проекты можно отмечать звездой и быстро возвращаться к ним из отдельного раздела.': 'Yes. Projects can be starred and revisited quickly from a dedicated section.', 'Она показывает общее время, количество запусков, избранные проекты и активность в библиотеке.': 'It shows total time, launches, favorite projects and library activity.', 'Да. HTML-файлы и локальные сайты выделены в отдельную категорию библиотеки.': 'Yes. HTML files and local sites have their own library category.', 'Это проекты, которые были добавлены недавно и которые удобно держать в быстром доступе.': 'These are projects added recently and kept handy for quick access.', 'Профиль связывает локальное имя, аватар и персональные настройки рабочего пространства.': 'The profile ties together the local name, avatar and workspace preferences.', '12 · ДОВЕРИЕ': '12 · TRUST', 'Загрузка': 'Downloading', 'Проверка': 'Verifying'};
for(const [k,v] of Object.entries(extraTranslations)) translationMap[k]=v;
const reverseMap=Object.fromEntries(Object.entries(translationMap).map(([r,e])=>[e,r]));
const complexHtml={
  heroTitleRu:'Твои файлы.<br><span>Твои проекты.</span><br>Твой интерфейс.', heroTitleEn:'Your files.<br><span>Your projects.</span><br>Your interface.'
};
function translateTree(root,lang){
  const map=lang==='en'?translationMap:reverseMap;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  const nodes=[]; let n; while((n=walker.nextNode())) nodes.push(n);
  nodes.forEach(node=>{
    if(!node.nodeValue.trim())return;
    let text=node.nodeValue;
    if(map[text.trim()]){ const leading=text.match(/^\s*/)?.[0]||'', trailing=text.match(/\s*$/)?.[0]||''; node.nodeValue=leading+map[text.trim()]+trailing; return; }
    for(const [from,to] of Object.entries(map)){ if(text.includes(from)) text=text.split(from).join(to); }
    node.nodeValue=text;
  });
}
function setLanguage(lang){
  activeLanguage=lang;
  translateTree(document.querySelector('.site-shell'),lang);
  // Re-apply the one HTML-rich headline after text-node translation.
  const heroTitle=$('.hero h1'); if(heroTitle)heroTitle.innerHTML=lang==='en'?complexHtml.heroTitleEn:complexHtml.heroTitleRu;
  document.documentElement.lang=lang;
  document.title=lang==='ru'?'Nexora 2.0 — твои файлы. Твои проекты. Твой интерфейс.':'Nexora 2.0 — Your files. Your projects. Your interface.';
  localStorage.setItem('nexoraLang',lang);
  updateBottomRevealText();
  refreshDynamicLanguage();
}
function refreshDynamicLanguage(){
  const isEn=activeLanguage==='en';
  const views=isEn?{
    overview:['WORKSPACE','Everything important, in front of you.','8 projects · 5 games · 3 files · 42 launches'],projects:['MY PROJECTS','Categories and quick launch.','Games · HTML · Upcoming · Photos · Custom files'],stats:['STATISTICS','18 h 24 min in projects.','42 launches · 3 favorites · 8 projects'],settings:['SETTINGS','Local profile and preferences.','Profile, motion and workspace behavior']
  }:{overview:['РАБОЧЕЕ ПРОСТРАНСТВО','Всё важное — перед глазами.','8 проектов · 5 игр · 3 файла · 42 запуска'],projects:['МОИ ПРОЕКТЫ','Категории и быстрый запуск.','Игры · HTML · Будущие · Фото · Свои файлы'],stats:['СТАТИСТИКА','18 ч 24 мин в проектах.','42 запуска · 3 избранных · 8 проектов'],settings:['НАСТРОЙКИ','Локальный профиль и параметры.','Профиль, motion и поведение рабочего пространства']};
  const active=$('.demo-tab.active'); const c=$('#demoContent');
  if(active&&c){ const d=views[active.dataset.view]||views.overview; c.innerHTML=`<div class="demo-view glass-inner"><div class="demo-hero"><small>${d[0]}</small><h3>${d[1]}</h3><p>${d[2]}</p></div></div>`; }
  if(demoNotice && active) demoNotice.textContent=isEn?`Section switched: ${active.textContent}`:`Раздел переключён: ${active.textContent}`;
}
function triggerLanguageChange(){
  if(languageLock||!langBtn)return;
  languageLock=true;
  const next=activeLanguage==='ru'?'en':'ru';
  if(languageTransitionText)languageTransitionText.textContent=next==='en'?'HELLO':'ПРИВЕТ';
  languageTransition?.classList.remove('run'); void languageTransition?.offsetWidth; languageTransition?.classList.add('run');
  setTimeout(()=>setLanguage(next),320);
  setTimeout(()=>languageTransition?.classList.remove('run'),1150);
  setTimeout(()=>languageLock=false,3150);
}
if(langBtn){
  langBtn.addEventListener('click',e=>{e.preventDefault();triggerLanguageChange();},{passive:false});
  langBtn.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&!e.repeat){ e.preventDefault(); triggerLanguageChange(); }});
}
const savedLang=localStorage.getItem('nexoraLang');
if(savedLang==='en'){activeLanguage='ru';setLanguage('en');} else {setLanguage('ru');}

// Bottom reveal: a minimal final cue instead of a permanent bottom navigation bar.
const bottomReveal=$('#bottomReveal'), bottomRevealCopy=$('#bottomRevealCopy'), bottomRevealText=$('#bottomRevealText');
function updateBottomRevealText(){
  if(!bottomRevealText)return;
  bottomRevealText.textContent=document.documentElement.lang==='en'?"You'll see the rest in the app.":'Остальное ты увидишь в приложении.';
}
bottomReveal?.addEventListener('click',()=>{
  const open=bottomRevealCopy?.classList.toggle('show');
  bottomReveal?.classList.toggle('open',open);
  bottomReveal?.setAttribute('aria-expanded',String(!!open));
  if(bottomRevealCopy)bottomRevealCopy.setAttribute('aria-hidden',String(!open));
  if(open){bottomRevealCopy.scrollIntoView({behavior:'smooth',block:'center'});}
});
updateBottomRevealText();

// Download progress ring — no fullscreen finale; completion remains inside the download card.
const progressFill=$('#progressFill'),pct=$('#progressPct'),stage=$('#progressStage');
let downloadRunning=false;
$('#downloadBtn')?.addEventListener('click',e=>{
  if(downloadRunning)return;
  downloadRunning=true;e.preventDefault();
  const href=e.currentTarget.getAttribute('href');
  const steps=[[8,'подготовка'],[28,'инициализация'],[53,'загрузка'],[76,'проверка'],[100,'готово']];
  let value=0;const timer=setInterval(()=>{
    value+=2;const current=steps.reduce((a,b)=>value>=b[0]?b:a,steps[0]);
    const circumference=540.35;
    if(progressFill)progressFill.style.strokeDashoffset=(circumference-(circumference*value/100)).toFixed(1);
    if(pct)pct.textContent=value+'%';if(stage)stage.textContent=current[1];
    $$('.download-markers span').forEach(m=>m.classList.toggle('active',Number(m.dataset.p)<=value));
    if(value>=100){clearInterval(timer);stage&&(stage.textContent='Готово — файл подготовлен');
      const a=document.createElement('a');a.href=href;a.download='Nexora-Setup.exe';a.style.display='none';document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>{downloadRunning=false},500);
    }
  },34);
});

$$('.story-card,.feature-card,.update-grid article,.category-grid button,.profile-card,.status-card,.workflow>div,.faq details').forEach(el=>el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();el.style.setProperty('--mx',`${((e.clientX-r.left)/r.width)*100}%`);el.style.setProperty('--my',`${((e.clientY-r.top)/r.height)*100}%`)}));
