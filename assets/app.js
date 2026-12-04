(function(){
"use strict";
var PARTS=["assets/c00.bin", "assets/c01.bin", "assets/c02.bin", "assets/c03.bin"];
/* 期望的总字节数，仅用于健康检查（软校验）：
   分片实际总长与 TOTAL 不一致时只在 console 里告警，仍然照常渲染页面，
   避免因忘记同步该常量而导致整页白屏。 */
var TOTAL=127044;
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
  fetch(url+"?v=5").then(function(res){
    if(!res.ok){throw new Error(url+" HTTP "+res.status);}
    return res.arrayBuffer();
  }).then(function(buf){
    pieces[i]=new Uint8Array(buf);
    if(++done<PARTS.length){return;}
    var total=pieces.reduce(function(n,x){return n+x.length;},0);
    /* 只有分片缺失/为空才是致命错误；长度只是校验信号 */
    var empty=pieces.filter(function(x){return !x||!x.length;});
    if(empty.length||!total){throw new Error("missing chunk data ("+total+" bytes)");}
    if(total!==TOTAL){
      console.warn("[resume] chunk length mismatch: got "+total+
                   " bytes, expected "+TOTAL+"; rendering anyway. "+
                   "Update TOTAL in assets/app.js if this change is intentional.");
    }
    var out=new Uint8Array(total),q=0;
    pieces.forEach(function(x){out.set(x,q);q+=x.length;});
    run(out);
  }).catch(function(e){fail(e.message);});
});
})();
