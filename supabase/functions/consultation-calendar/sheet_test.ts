import { assertEquals, assertRejects } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { sheetStatus, sheetPlan, syncConsultationSheet } from '../_shared/consultation-sheet.ts';
const b = { id:'ba07e8c9-856b-414d-b8f2-130a8bb52ace', full_name:'آزمون', phone:'09120000000',user_id:12,email:'test@example.com',status:'confirmed',slot:{date:'2026-12-26',start_time:'15:40:00'} };
Deno.test('confirmed consultation is approve, not pending; terminal statuses preserved',()=>{
 assertEquals(sheetStatus('confirmed'),'approve');assertEquals(sheetStatus('pending'),'pending');assertEquals(sheetStatus('completed'),'done');assertEquals(sheetStatus('cancelled'),'canceled');assertEquals(sheetStatus('no_show'),'canceled');
});
Deno.test('existing legacy row is updated, never appended, without touching staff notes',()=>{
 const rows=[[],['آزمون','9120000000','12','test@example.com','','2026-12-26','15:40','pending','یادداشت','کارشناس','پیگیری','دوره','کد','یادداشت دیگر']];
 const p=sheetPlan(rows,b);assertEquals(p.values,[]);assertEquals(p.data.map(d=>d.range),["'صف مشاوره'!F2:H2","'صف مشاوره'!O2"]);assertEquals(p.data[0].values,[['2026-12-26','15:40','approve']]);
});
Deno.test('new consultation retains Tehran wall time and uses RAW-safe text row',()=>{
 const p=sheetPlan([[]],b);assertEquals(p.values[0].slice(5,8),['2026-12-26','15:40','approve']);assertEquals(p.values[0][14],b.id);assertEquals(p.values[0].slice(9,14),['','','','','']);
});
Deno.test('booking ID follows rescheduled consultation and repeat sync has no write',()=>{
 const r=['آزمون','9120000000',12,b.email,'','2026-12-24','11:00','pending','','','','','','',b.id];
 assertEquals(sheetPlan([[],r],b).values,[]);
 r.splice(5,3,'2026-12-26','15:40','approve');assertEquals(sheetPlan([[],r],b).data,[]);
});
Deno.test('same person at another time or conflicting identity is not overwritten',()=>{
 const r=['آزمون','9120000000',12,b.email,'','2026-12-26','11:00','pending'];assertEquals(sheetPlan([[],r],b).values.length,1);
 r[6]='15:40';r[3]='other@example.com';assertEquals(sheetPlan([[],r],b).values.length,1);
});
Deno.test('sheet rejection is not a success and no blind retry occurs',async()=>{
 Deno.env.set('GOOGLE_SHEETS_API_KEY','fixture');Deno.env.set('LOVABLE_API_KEY','fixture');let calls=0;
 await assertRejects(()=>syncConsultationSheet({},b.id,(()=>{calls++;return Promise.resolve(new Response('permission denied',{status:403}));}) as typeof fetch),Error,'403');assertEquals(calls,1);
});
