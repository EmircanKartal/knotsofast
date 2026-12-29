// Every word on the page that is not part of an English lesson: the interface in both languages, and the lessons in Turkish.
// The English lessons are in lessons.js. Keep the steps here in the same order.
export const ui = {
  en: {
    title: 'knot so fast: fishing knots in 3D', levels: ['', 'Beginner', 'Medium', 'Expert'], range: (a, b) => a === b ? `${a}%` : `${a}–${b}%`,
    home: 'All knots', h1: ['Learn to tie', 'fishing knots'], intro: 'Seven knots in 3D, one step at a time.', all: 'See all seven',
    need: 'What are you tying?', learn: k => `Learn the ${/^(Palomar|FG)$/.test(k) ? k : k[0].toLowerCase() + k.slice(1)}`,
    how: 'How strength is measured', story: 'The story behind it', start: 'Start with the easiest', again: 'Watch again', prev: 'Previous step', next: 'Next step', steps: 'Steps', language: 'Language', close: 'Close', play: 'Move the knot', pause: 'Stop the knot',
    tagEnd: 'Tag end', tagMain: 'Main line', tagFold: 'Fold', tagLead: 'Leader',
    kept: 'of line strength kept', guess: 'of line strength, by estimate', short: 'strength kept', gauge: 'Strength gauge', ask: 'How is this measured?',
    count: n => `${n} steps`, step: (i, n) => `Step ${i} of ${n}`, nextKnot: k => `Next: ${k}`, last: 'That was the last one',
    done: k => `That’s the ${/^(Palomar|FG)$/.test(k) ? k : k[0].toLowerCase() + k.slice(1)}`, compare: 'Compare yours with this one, then pull hard to test it.',
    failed: 'This knot did not load', retry: 'Check your connection and press down to try again.',
    howTitle: 'How the strength is measured', howText: 'A machine pulls the line until it breaks, first without a knot and then with one. The gauge shows how much of the strength is left.',
    alone: 'Line alone', knotted: 'With a knot', kg: n => `${n} kg`, result: '80%', resultText: 'of the strength is left: 8 kg out of 10 kg. This is an example with round numbers.',
    here: 'This knot', hooks: 'Hooks and loops', joins: 'Joining two lines',
    fair: 'The two groups were tested differently, so compare knots only within one group. Your own result depends on your line and on how neatly you tie.', also: 'Turns and uses were checked with',
    storyTitle: 'The story behind it',
    storyText: ['To go fishing, you need someone who really knows how to tie a knot. For us, that is the neighbour’s kid.', 'We used to babysit him. At 10 he started going out with his grandpa, and now he is the fishing expert who teaches us everything.', 'But he isn’t always around. So I built knot so fast, just for fun, for the days when we want to fish and he can’t come.'],
    code: 'See the code on GitHub',
  },
  tr: {
    title: 'knot so fast: 3D balıkçı düğümleri', levels: ['', 'Başlangıç', 'Orta', 'Uzman'], range: (a, b) => a === b ? `%${a}` : `%${a}–${b}`,
    home: 'Tüm düğümler', h1: ['Balıkçı düğümü', 'atmayı öğren'], intro: '3D yedi düğüm, adım adım.', all: 'Yedisini de gör',
    need: 'Ne bağlayacaksın?', learn: k => k === 'Cerrah ilmeği' ? 'Cerrah ilmeğini öğren' : `${k} düğümünü öğren`,
    how: 'Sağlamlık nasıl ölçülüyor', story: 'Bu site nasıl ortaya çıktı?', start: 'En kolayından başla', again: 'Tekrar izle', prev: 'Önceki adım', next: 'Sonraki adım', steps: 'Adımlar', language: 'Dil', close: 'Kapat', play: 'Düğümü oynat', pause: 'Düğümü durdur',
    tagEnd: 'Serbest uç', tagMain: 'Ana misina', tagFold: 'Kıvrım', tagLead: 'Lider',
    kept: 'misina gücü korunuyor', guess: 'misina gücü korunuyor (tahmini)', short: 'sağlamlık', gauge: 'Sağlamlık göstergesi', ask: 'Bu nasıl ölçülüyor?',
    count: n => `${n} adım`, step: (i, n) => `Adım ${i} / ${n}`, nextKnot: k => `Sıradaki ${k}`, last: 'Bu sonuncusuydu',
    done: k => `${k} hazır`, compare: 'Kendi düğümünü bununla karşılaştır, sonra sıkıca çekip dene.',
    failed: 'Bu düğüm yüklenemedi', retry: 'Bağlantını kontrol et ve yeniden denemek için aşağı tuşuna bas.',
    howTitle: 'Sağlamlık nasıl ölçülüyor', howText: 'Bir makine misinayı önce düğümsüz, sonra düğümlü olarak kopana kadar çeker. Gösterge, gücün ne kadarının kaldığını gösterir.',
    alone: 'Düğümsüz', knotted: 'Düğümlü', kg: n => `${n} kg`, result: '%80', resultText: 'Gücün bu kadarı kaldı, yani 10 kilonun 8’i. Bu, yuvarlak sayılarla bir örnek.',
    here: 'Bu düğüm', hooks: 'İğne ve ilmek düğümleri', joins: 'İki misinayı birleştirenler',
    fair: 'İki grup farklı şekilde test edildi, bu yüzden düğümleri yalnızca kendi grubu içinde karşılaştır. Senin sonucun misinana ve düğümü ne kadar düzgün attığına bağlı.', also: 'Sarım sayılarını ve kullanım yerlerini kontrol ettiğimiz kaynak',
    storyTitle: 'Bu site nasıl ortaya çıktı?',
    storyText: ['Balığa çıkmak için düğüm atmayı gerçekten bilen biri gerekir. Bizim için o kişi bir komşu çocuğuydu.', 'Küçükken biz ona bakıcılık yapardık. 10 yaşında dedesiyle balığa çıkmaya başladı ve şimdi balıkçılıkta uzman oldu. Her şeyi bize o öğretiyor.', 'Ama her zaman yanımızda olamıyor. Ben de sırf eğlencesine knot so fast’i yaptım. Canımız balığa gitmek istediğinde o gelemese bile düğümü kendimiz atalım diye.'],
    code: 'Kodu GitHub’da gör',
  },
};

// The list on the welcome screen: [what you want to tie, what else the knot is called]. The other names were checked on
// Wikipedia, knots3d.com and animatedknots.com. Palomar and snell have no other common name, so they get a short description.
export const needs = {
  clinch: { en: ['A hook, for the first time', 'Also called the fisherman’s knot or salmon knot'], tr: ['İğne, ilk defa', 'Diğer adları Fisherman’s knot ve Salmon knot'] },
  palomar: { en: ['A hook on braid', 'A simple overhand knot, tied with the line doubled'], tr: ['İp misinaya iğne', 'Misinayı ikiye katlayıp attığın basit bir düğüm'] },
  uni: { en: ['Anything with a ring', 'Also called the Grinner knot or Duncan loop'], tr: ['Halkası olan bir şey', 'Diğer adları Grinner knot ve Duncan loop'] },
  surgeon: { en: ['A loop at the end', 'Also called the double loop or double overhand loop'], tr: ['Misina ucuna ilmek', 'Diğer adları Double loop ve Double overhand loop'] },
  snell: { en: ['A hook for bait', 'The knot on hooks that are sold already tied'], tr: ['Yemli av için iğne', 'Hazır bağlı satılan iğnelerdeki düğüm'] },
  doubleuni: { en: ['Two lines together', 'Also called uni to uni or the double Grinner knot'], tr: ['İki misinayı birbirine', 'Diğer adları Uni to uni ve Double Grinner knot'] },
  fg: { en: ['Thin braid to a thick leader', 'Also called the Sebile knot or GT knot'], tr: ['İnce ip misinayı kalın lidere', 'Diğer adları Sebile knot ve GT knot'] },
};

// Where each strength number comes from: [note, sources].
export const tests = {
  clinch: { en: '96% on nylon, 75% on fluorocarbon', tr: 'Naylonda %96, florokarbonda %75', from: ['fs'] },
  palomar: { en: '89% on nylon, 82% on fluorocarbon', tr: 'Naylonda %89, florokarbonda %82', from: ['fs'] },
  uni: { en: 'On 40 lb nylon', tr: '40 lb naylon misinada', from: ['line'] },
  surgeon: { en: 'An estimate from two knot guides. We found no published pull test.', tr: 'İki düğüm rehberinden alınan bir tahmin. Yayımlanmış bir çekme testi bulamadık.', from: ['guide', 'guide2'] },
  snell: { en: '93% in one test, 45% in another', tr: 'Bir testte %93, bir başkasında %45', from: ['snell', 'line'] },
  doubleuni: { en: 'Braid to a leader, best entries in two line sizes', tr: 'İp misinadan lidere, iki kalınlıkta en iyi sonuçlar', from: ['igfa', 'igfa2'] },
  fg: { en: 'Braid to a leader, best entries in two line sizes', tr: 'İp misinadan lidere, iki kalınlıkta en iyi sonuçlar', from: ['igfa', 'igfa2'] },
};

const wet = ['Düğümü ıslat', 'Sıkmadan önce suya batır. Kuru düğüm sıkışırken ısınır, ısı da misinayı zayıflatır.'];
export const turkish = {
  clinch: {
    name: 'Improved Clinch', use: 'Misinayı iğneye, sahteye ya da fırdöndüye bağlar. Çoğu kişi önce bunu öğrenir.',
    proof: 'Çok özenle atıldığında naylonda %96, florokarbonda %75. İp misinada kayar, orada başka bir düğüm kullan.',
    steps: [
      ['İğneden geçir', 'Misinanın ucunu iğnenin halkasından geçir. Çalışmak için bir karış kadar pay bırak.'],
      ['Beş tur sar', 'Ucu ana misinanın etrafına, iğneden uzaklaşarak sar.'],
      ['Küçük boşluktan geçir', 'Ucu geri getir ve iğne halkasının hemen üstündeki boşluktan geçir.'],
      ['Büyük ilmekten geçir', 'Az önce daha büyük bir ilmek oluştu. Ucu ondan da geçir.'],
      wet,
      ['Ana misinayı çek', 'Yavaşça ve aynı güçle çek. Sarımlar aşağı kayar ve halkanın üstünde toplanır.'],
      ['Ucu kes', 'Fazla ucu kes ama kısa bir pay bırak.'],
    ],
  },
  palomar: {
    name: 'Palomar', use: 'Misinayı iğneye ya da sahteye bağlar. Az adımlıdır, tur saymak gerekmez, ip misinada da tutar.',
    proof: 'Naylonda %89, florokarbonda %82. İnce ip misinada %63 tuttu, bu da o testteki en iyi ip misina düğümüyle hemen hemen aynı.',
    steps: [
      ['Misinayı katla, kıvrımı geçir', 'Yaklaşık 15 cm misinayı ikiye katla ve katlanan ucu iğnenin halkasından geçir.'],
      ['Basit bir düğüme başla', 'Kıvrımı yukarı al ve ayakkabı bağlar gibi çift misinanın etrafından dolaştır.'],
      ['Kıvrımı içinden çek', 'Oluşan ilmekten geçir. Gevşek bırak, iğne aşağıda sallansın.'],
      ['İğneyi kıvrımdan geçir', 'Kıvrımı aç, iğnenin tamamının altından dolaştır ve arkadan yukarı al.'],
      wet,
      ['İki misinayı birden çek', 'İğneyi tut ve düğüm halkaya oturana kadar iki misinayı birlikte çek.'],
      ['Ucu kes', 'Kısa misinayı düğümün yakınından kes ama küçük bir pay bırak.'],
    ],
  },
  uni: {
    name: 'Uni', use: 'Misinayı halkası olan hemen her şeye bağlar. Bir kez öğrenince Çift Uni’nin de yarısını bilirsin.',
    proof: '40 lb naylonda %81, aynı testte Palomar ile başa baş.',
    steps: [
      ['İğneden geçir', 'Ucu iğnenin halkasından geçir ve ana misinanın yanına geri yatır.'],
      ['Bir ilmek yap', 'Ucu iğneye doğru geri döndür. Misinanın yanında açık bir ilmek dursun.'],
      ['Beş tur sar', 'Her turda iki misinanın etrafından dolaş ve ilmeğin içinden geç. İp misinada on tur kadar yap.'],
      wet,
      ['Ucu çek', 'Sarımlar düzgün bir yay gibi kapanana kadar yalnızca kısa ucu çek.'],
      ['Aşağı kaydır', 'Şimdi ana misinayı çek. Düğüm iğnenin halkasına değene kadar kayar.'],
      ['Ucu kes', 'Fazla ucu kes ama kısa bir pay bırak.'],
    ],
  },
  surgeon: {
    name: 'Cerrah ilmeği', use: 'Misinanın ucunda, lider ya da takım takmak için sağlam bir ilmek yapar. Buradakilerin en hızlısı.',
    proof: 'Düğüm rehberleri böyle söylüyor. Arkasında yayımlanmış bir çekme testi bulamadık, kabaca bir değer olarak al.',
    steps: [
      ['Misinayı katla', 'Misinanın ucunu ikiye katla. Kıvrım, bitince ilmeğin kendisi olacak.'],
      ['Bir halka yap', 'Çift misinayı kendi üstünden geçene kadar döndür.'],
      ['Bir kez geçir', 'Kıvrımı halkadan geçir, ayakkabı bağının ilk düğümü gibi.'],
      ['Bir kez daha geçir', 'Aynı halkadan ikinci kez geçir. Düğümü tutan işte bu ikinci geçiştir.'],
      wet,
      ['İlmeği çekip aç', 'Üstteki iki misinayı tut ve düğüm küçülüp sıkışana kadar ilmeği aşağı çek.'],
      ['Ucu kes', 'Düğümün yanındaki kısa misinayı kes ama küçük bir pay bırak.'],
    ],
  },
  snell: {
    name: 'Snell', use: 'Yalnızca halkaya değil, iğnenin sapına sarılır. Böylece çekiş iğneyle aynı doğrultuda olur. Yemli avda sevilir.',
    proof: 'Testler birbirini hiç tutmuyor. Birinde %93, bir başkasında %45. Büyük bir balıkta güvenmeden önce kendi düğümünü dene.',
    steps: [
      ['Misinayı sapa yatır', 'Ucu iğnenin halkasından geçir ve iğnenin düz kısmı boyunca yatır.'],
      ['Bir ilmek yap', 'Ucu halkaya doğru geri döndür. İğnenin yanında bir ilmek dursun.'],
      ['Altı tur sar', 'Her turda ilmeğin içinden geçerek sapı ve misinayı birlikte sar. İğnenin kıvrımına doğru ilerle.'],
      wet,
      ['İki ucu da çek', 'Sarımları yerinde tut. Önce kısa ucu, sonra ana misinayı çek. Sarımlar sapı kavrasın.'],
      ['Ucu kes', 'Fazla ucu kes ama kısa bir pay bırak.'],
    ],
  },
  doubleuni: {
    name: 'Çift Uni', use: 'İki misinayı birleştirir, örneğin ana misinayla lideri. Birbirine kilitlenen iki Uni düğümüdür.',
    proof: 'İp misinadan lidere, laboratuvar makinesinde ölçüldü. Orada birleştirme düğümlerinin çoğu düşük çıktı. Blood ve FG daha sağlamdı.',
    steps: [
      ['İki misinayı yan yana koy', 'Uçları ters yönlere baksın ve yaklaşık 15 cm üst üste gelsinler.'],
      ['İki yanda birer ilmek yap', 'Her ucu geri döndür, misinaların yanında birer ilmek dursun. Sırayla da yapabilirsin.'],
      ['Her ucu sar', 'İki misinanın etrafından ve ilmeğin içinden dört beş kez geç. İp misinada daha çok sar.'],
      wet,
      ['Misinaları iki yana çek', 'Önce kısa uçlarla iki sarımı kapat. Sonra iki ana misinayı çek, düğümler birbirine kayar.'],
      ['İki ucu da kes', 'Kısa uçları kes ama küçük birer pay bırak.'],
    ],
  },
  fg: {
    name: 'FG', use: 'İnce ip misinayı kalın lidere bağlar. O kadar incedir ki kamışın halkalarından kayıp geçer. En son bunu öğren.',
    proof: 'Çift Uni ile aynı laboratuvar makinesindeki en iyi FG düğümleri. Orada dört kişi bağladı ve %49 ile %73 arasında sonuç aldı, yani pratik fark yaratıyor.',
    steps: [
      ['İp misinayı gergin tut', 'İnce ip misinayı iki yönde gergin tut ve kalın lideri üstüne çapraz koy.'],
      ['Üstten ve alttan ör', 'Lideri ip misinanın önce üstünden, sonra altından geçir. Her geçişte ip misina öbür yana yatar.'],
      ['Örmeye devam et', '12 ile 15 çift geçiş yap ve ip misinayı hiç gevşetme. Burada daha azı görünüyor.'],
      ['İki ilmekle kilitle', 'Kısa ip misinayı iki misinanın etrafından ve kendi ilmeğinden geçir. Bunu iki kez yap.'],
      wet,
      ['Çok sıkı çek', 'İp misinayı ve lideri iki yana çek. Örgü lidere gömülür ve rengi koyulaşır.'],
      ['İki kısa ucu da kes', 'Lideri örgünün dibinden kes, sonra kısa ip misinayı kes.'],
    ],
  },
};
