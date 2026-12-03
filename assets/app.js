(function(){
"use strict";
var PARTS=["assets/c00.bin", "assets/c01.bin", "assets/c02.bin", "assets/c03.bin"];
var TOTAL=123396;
function run(bytes){
  var txt=new TextDecoder("utf-8").decode(bytes);
  document.open();
  document.write(txt);
  document.close();
}
function fail(msg){
  document.documentElement.innerHTML='<body style="margin:0;padding:32px;background:#05080a;color:#9db0a8;font:14px/1.7 monospace">resume failed to load: '+msg+'</body>';
}
var done=0,pieces=[];
PARTS.forEach(function(url,i){
  fetch(url+"?v=3").then(function(res){
    if(!res.ok){throw new Error(url+" HTTP "+res.status);}
    return res.arrayBuffer();
  }).then(function(buf){
    pieces[i]=new Uint8Array(buf);
    if(++done<PARTS.length){return;}
    var total=pieces.reduce(function(n,x){return n+x.length;},0);
    if(total!==TOTAL){throw new Error("length "+total);}
    var out=new Uint8Array(total),q=0;
    pieces.forEach(function(x){out.set(x,q);q+=x.length;});
    run(out);
  }).catch(function(e){fail(e.message);});
});
})();
