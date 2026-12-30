import { assertEquals, assertRejects } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { sheetStatus, sheetPlan, syncConsultationSheet, consultationSortRequests } from '../_shared/consultation-sheet.ts';
const b = { id:'ba07e8c9-856b-414d-b8f2-130a8bb52ace', full_name:'آزمون', phone:'09120000000',user_id:12,email:'test@example.com',status:'confirmed',slot:{date:'2026-12-26',start_time:'15:40:00'} };
const ID_INDEX = 31;
Deno.test('confirmed consultation is approved, not pending; terminal statuses preserved',()=>{
 assertEquals(sheetStatus('confirmed'),'approved');assertEquals(sheetStatus('pending'),'pending');assertEquals(sheetStatus('completed'),'done');assertEquals(sheetStatus('cancelled'),'canceled');assertEquals(sheetStatus('no_show'),'canceled');
});
Deno.test('existing legacy row is updated, never appended, without touching staff notes',()=>{
 const rows=[[],['آزمون','9120000000','12','test@example.com','','2026-12-26','15:40','pending','یادداشت','کارشناس','پیگیری','دوره','کد','یادداشت دیگر','یادداشت پیگیری کارشناس']];
 const p=sheetPlan(rows,b);assertEquals(p.values,[]);assertEquals(p.data.map(d=>d.range),["'صف مشاوره'!F2:H2","'صف مشاوره'!AF2"]);assertEquals(p.data[0].values,[['2026-12-26','15:40','approved']]);assertEquals(rows[1][14],'یادداشت پیگیری کارشناس');
});
Deno.test('new consultation retains Tehran wall time and uses RAW-safe text row',()=>{
 const p=sheetPlan([[]],b);assertEquals(p.values[0].slice(5,8),['2026-12-26','15:40','approved']);assertEquals(p.values[0][ID_INDEX],b.id);assertEquals(p.values[0].length,32);assertEquals(p.values[0].slice(9,31),Array(22).fill(''));
});
Deno.test('booking ID follows rescheduled consultation and repeat sync has no write',()=>{
 const r=['آزمون','9120000000',12,b.email,'','2026-12-24','11:00','pending'];r[ID_INDEX]=b.id;
 assertEquals(sheetPlan([[],r],b).values,[]);
 r.splice(5,3,'2026-12-26','15:40','approved');assertEquals(sheetPlan([[],r],b).data,[]);
});
Deno.test('same person at another time or conflicting identity is not overwritten',()=>{
 const r=['آزمون','9120000000',12,b.email,'','2026-12-26','11:00','pending'];assertEquals(sheetPlan([[],r],b).values.length,1);
 r[6]='15:40';r[3]='other@example.com';assertEquals(sheetPlan([[],r],b).values.length,1);
});
Deno.test('sheet rejection is not a success and no blind retry occurs',async()=>{
 Deno.env.set('GOOGLE_SHEETS_API_KEY','fixture');Deno.env.set('LOVABLE_API_KEY','fixture');let calls=0;
 await assertRejects(()=>syncConsultationSheet({},b.id,(()=>{calls++;return Promise.resolve(new Response('permission denied',{status:403}));}) as typeof fetch),Error,'403');assertEquals(calls,1);
});

Deno.test('sessions group by appointment date and time, not insertion or approval order',()=>{
 const row=(date:string,time:string,id:string)=>{const r=['','','','','',date,time,'approved'];r[ID_INDEX]=id;return r;};
 const rows=[['header'],row('2026-12-26','15:40',b.id),row('2026-12-24','11:00',b.id),row('2026-12-26','14:00',b.id)];
 const req=consultationSortRequests(rows,0);
 assertEquals(req,[{sortRange:{range:{sheetId:0,startRowIndex:1,endRowIndex:4},sortSpecs:[{dimensionIndex:5,sortOrder:'ASCENDING'},{dimensionIndex:6,sortOrder:'ASCENDING'}]}}]);
 const sorted=[rows[0],rows[2],rows[3],rows[1]];
 assertEquals(consultationSortRequests(sorted,0),[]);
});
Deno.test('sorting moves full rows and does not touch historical rows or staff notes',()=>{
 const historical=['history','','','','','legacy date'];
 const late=['late','','','','','2026-12-26','15:40','approved','staff note'];late[ID_INDEX]=b.id;
 const early=['early','','','','','2026-12-26','14:00','approved','other note'];early[ID_INDEX]=b.id;
 const rows=[['header'],historical,late,early];const requests=consultationSortRequests(rows,0);
 assertEquals(requests.length,1); assertEquals(requests[0].sortRange.range,{sheetId:0,startRowIndex:2,endRowIndex:4});
 // No column bounds means the entire rows (including staff columns) are sorted.
 assertEquals(rows[2][8],'staff note');assertEquals(rows[1],historical);
});

Deno.test('manually entered incomplete rows are fixed barriers and never block sync',()=>{
 const row=(time:string)=>{const r=['','','','','','2026-12-26',time,'approved'];r[ID_INDEX]=b.id;return r;};
 const rows=[['header'],row('15:40'),row('14:00'),['manual note'],row('17:40'),row('16:00')];
 const req=consultationSortRequests(rows,0);
 assertEquals(req.map(r=>r.sortRange.range),[{sheetId:0,startRowIndex:1,endRowIndex:3},{sheetId:0,startRowIndex:4,endRowIndex:6}]);
 assertEquals(consultationSortRequests([['header'],row('14:00'),['manual note']],0),[]);
});
Deno.test('future sync writes approved and atomically orders full rows',async()=>{
 Deno.env.set('GOOGLE_SHEETS_API_KEY','fixture');Deno.env.set('LOVABLE_API_KEY','fixture');
 const first=['','','','','','2026-12-26','17:00','approved'];first[ID_INDEX]=b.id;
 const second=['','','','','','2026-12-26','14:00','approved'];second[ID_INDEX]='10c6b2da-b4f9-4417-8f34-c94b3bd8a6d6';
 const rows=[['header'],first,second];
 const writes:any[]=[];
 const request=(async (url:any,init:any)=>{
  if(init.method==='POST'){writes.push({url:String(url),body:JSON.parse(init.body)});return Response.json({});}
  if(String(url).includes('?fields='))return Response.json({sheets:[{properties:{sheetId:0,title:'صف مشاوره'}}]});
  return Response.json({values:rows});
 }) as typeof fetch;
 const client={from:()=>({select:()=>({eq:()=>({single:async()=>({data:b,error:null})})})})};
 const result=await syncConsultationSheet(client,b.id,request);
 assertEquals(writes[0].body.data[0].values,[['2026-12-26','15:40','approved']]);
 assertEquals(writes[1].body.requests[0].sortRange.range,{sheetId:0,startRowIndex:1,endRowIndex:3});
 assertEquals(result.sorted,1);
});
