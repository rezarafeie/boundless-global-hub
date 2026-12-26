export interface ConsultationNote {
  id: string;
  user_id: number;
  type: string;
  content: string;
  created_by?: string;
  created_at: string;
}

// Existing consultation writers record the booking reference in a source line.
// Never fall back to another consultation for the same person or to a date match.
export function notesForConsultation(notes: ConsultationNote[], bookingId: string, userId: number): ConsultationNote[] {
  if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(bookingId)) return [];
  const id = bookingId.toLowerCase();
  return notes.filter(note => {
    if (note.user_id !== userId || !['consultation', 'education_consultation'].includes(note.type)) return false;
    const source = note.content.match(/(?:^|\n)\s*منبع:\s*مشاوره(?:\s+(?:فروش|آموزشی))?\s*\(([a-f0-9-]+)\)\s*(?:\n|$)/i);
    const ref = source?.[1].toLowerCase();
    return ref === id || ref === id.slice(0, 8);
  }).sort((a, b) => b.created_at.localeCompare(a.created_at));
}
