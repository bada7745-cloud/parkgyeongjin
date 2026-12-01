(function(){
  'use strict';
  // Draw in normalized chart coordinates so the bay fits every landscape viewport.
  window.drawStarCoast=function(k,w,h,time,chapter,restored){
    k.save();k.scale(w/400,h/240);
    function silhouette(points,color){
      k.fillStyle=color;k.beginPath();points.forEach(([x,y],i)=>k[i?'lineTo':'moveTo'](x,y));k.closePath();k.fill();
    }
    const sea=k.createLinearGradient(0,185,0,240);
    sea.addColorStop(0,['#619da4','#7a80b0','#ca9d9a'][chapter]);sea.addColorStop(.3,'#476880');sea.addColorStop(1,'#213a58');
    silhouette([[0,163],[35,140],[70,168],[112,149],[154,177],[208,152],[234,161],[290,133],[326,164],[371,147],[400,173],[400,199],[0,199]],'#555378');
    silhouette([[0,168],[35,155],[63,176],[110,169],[142,183],[187,179],[235,163],[276,179],[320,160],[362,167],[400,153],[400,196],[0,196]],'#384762');
    k.fillStyle=sea;k.fillRect(0,187,400,53);
    for(let i=0;i<30;i++){
      let x=(i*89)%400,y=190+((i*29)%49);
      k.fillStyle=i%3?'#c2e4e04d':'#ffe9c780';k.fillRect(x+Math.sin(time+i)*3,y,3+i%12,1);
    }
    silhouette([[0,200],[22,193],[48,190],[76,202],[96,205],[85,211],[39,214],[0,220]],'#26384e');
    k.fillStyle='#e4c398';k.fillRect(40,157,6,35);k.fillStyle='#9e6877';k.fillRect(40,169,6,6);
    k.fillStyle='#ffdb8a';k.fillRect(39,152,8,5);
    silhouette([[37,152],[43,145],[49,152]],'#403651');
    const beam=k.createLinearGradient(45,154,146,150);beam.addColorStop(0,'#fff5b170');beam.addColorStop(1,'#fff5b100');
    const drift=Math.sin(time*.6)*5;silhouette([[45,153],[154,139+drift],[154,161+drift],[45,156]],beam);
    k.save();k.translate(291,199+Math.sin(time)*1.3);
    silhouette([[-12,0],[14,0],[8,5],[-6,5]],'#302d46');silhouette([[0,-22],[0,-2],[-10,-2]],'#f8d9ad');silhouette([[2,-18],[10,-2],[2,-2]],'#c88c82');k.restore();
    if(restored){
      k.save();k.translate(201,53);k.strokeStyle='#fff3b7';k.lineWidth=1.2;k.shadowColor='#ffe79c';k.shadowBlur=9;k.beginPath();
      if(chapter===0){k.arc(0,0,15,0,Math.PI*2);k.moveTo(0,-20);k.lineTo(5,0);k.lineTo(0,20);k.lineTo(-5,0);k.closePath();}
      if(chapter===1){k.moveTo(-26,2);k.bezierCurveTo(-16,-21,9,-16,15,-4);k.quadraticCurveTo(24,-5,28,-13);k.quadraticCurveTo(28,0,19,5);k.bezierCurveTo(7,23,-19,19,-26,2);k.moveTo(-16,-1);k.lineTo(-15,-1);}
      if(chapter===2){k.moveTo(-21,-9);k.lineTo(-11,-1);k.lineTo(0,-15);k.lineTo(11,-1);k.lineTo(21,-9);k.lineTo(15,11);k.lineTo(-15,11);k.closePath();}
      k.stroke();k.restore();
    }
    k.restore();
  };
})();