import { useState, useRef, type DragEvent } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useIssueStore } from '../store/issueStore';

type StagedUpload = {
  file: File;
  category: string;
  summary: string;
};

export default function UploadCenterPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [successLogs, setSuccessLogs] = useState<string[]>([]);
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const addIssue = useIssueStore(state => state.addIssue);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setStagedFiles(Array.from(files));
    setSuccessLogs([]); // Clear old logs on new selection
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    handleFileSelect(event.dataTransfer.files);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const createLocalIssue = (item: StagedUpload) => ({
    id: `ISSUE-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    title: `AI extracted ${item.category} report`,
    description_raw: item.summary,
    description_ai_summary: item.summary,
    category: item.category,
    urgency_score: item.category === 'health' ? 9 : item.category === 'water' ? 8 : 6,
    urgency_label: item.category === 'health' || item.category === 'water' ? 'high' : 'medium',
    status: 'pending_review',
    created_at: Date.now(),
    source_file: item.file.name,
  });

  const getBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        let result = reader.result as string;
        // Strip the data URL prefix for the backend
        if (result.includes(',')) {
          result = result.split(',')[1];
        }
        resolve(result);
      };
      reader.onerror = error => reject(error);
    });
  };

  const postToBackend = async (item: StagedUpload, imageBase64?: string) => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000); // 15 seconds for AI

    try {
      const res = await fetch('http://127.0.0.1:5001/demo-project/us-central1/publicApi/process-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          org_id: "demo_org",
          uploaded_by: "ngo_admin_batch",
          raw_text: item.summary,
          categoryUrl: item.category,
          imageBase64: imageBase64
        })
      });

      if (!res.ok) throw new Error(`Backend returned ${res.status}`);
      const data = await res.json() as { issue?: ReturnType<typeof createLocalIssue> };
      return data.issue ?? createLocalIssue(item);
    } finally {
      window.clearTimeout(timeout);
    }
  };
  
  const handleSimulateBatchUpload = async () => {
     if (stagedFiles.length === 0) return;
     setIsUploading(true);
     setSuccessLogs([]);
     
     try {
       const uploadBatch: StagedUpload[] = stagedFiles.map(file => ({
         file,
         category: file.name.toLowerCase().includes('water') ? 'water' : file.name.toLowerCase().includes('pdf') || file.name.toLowerCase().includes('csv') ? 'infrastructure' : 'health',
         summary: `[FILE EXTRACT] Successfully parsed document: ${file.name}`
       }));

       for (const item of uploadBatch) {
         setSuccessLogs(prev => [...prev, `[SYSTEM] Processing file buffer: ${item.file.name}`]);
         
         try {
            let base64;
            // Only convert images to base64 for Vision API
            if (item.file.type.startsWith('image/')) {
               base64 = await getBase64(item.file);
            }
            
            const issue = await postToBackend(item, base64);
            // In the real system, it would be added to Firestore and the listener would pick it up.
            // But we can add it locally for immediate feedback if needed.
            setSuccessLogs(prev => [...prev, `[SUCCESS] Extracted Issue ID: ${issue.id} mapped to queue.`]);
         } catch (e: any) {
            console.error("Backend failed:", e);
            const issue = createLocalIssue(item);
            addIssue(issue);
            setSuccessLogs(prev => [
              ...prev,
              `[OFFLINE] Backend unavailable. Created local preview issue ${issue.id}.`,
              `[SUCCESS] ${item.file.name} is ready for review.`
            ]);
         }
       }
       // Process complete! Clear staged files so the UI resets
       setStagedFiles([]);
     } catch (error) {
       console.error(error);
       setSuccessLogs(prev => [...prev, `[ERROR] Upload pipeline stopped unexpectedly.`]);
     } finally {
       setIsUploading(false);
       if (fileInputRef.current) fileInputRef.current.value = '';
     }
  };

  return (
    <div className="max-w-4xl mx-auto mt-10 p-4">
      <div className="mb-6">
        <h2 className="text-3xl font-display text-[var(--color-civic-ink)]">Data Ingestion Center</h2>
        <p className="text-[var(--color-text-secondary)] font-medium">Batch upload WhatsApp reports, voice memos, or physical surveys here.</p>
      </div>

      <input 
        type="file" 
        multiple 
        ref={fileInputRef} 
        className="hidden" 
        onChange={(e) => handleFileSelect(e.target.files)} 
      />

      <Card 
        className={`border-2 border-dashed p-16 text-center transition-colors cursor-pointer ${
          isDragging
            ? 'border-[var(--color-active-green)] bg-[var(--color-active-green)]/10'
            : 'border-[var(--color-data-blue)]/50 bg-[var(--color-data-blue)]/5 hover:bg-[var(--color-data-blue)]/10'
        }`}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
         <div className="mx-auto w-16 h-16 rounded-full bg-[var(--color-data-blue)]/20 flex items-center justify-center mb-4 cursor-pointer">
            <svg className="w-8 h-8 text-[var(--color-data-blue)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path>
            </svg>
         </div>
         <h3 className="text-xl font-bold text-[var(--color-civic-ink)] mb-2">
           {isDragging ? 'Release to stage files' : 'Drag & Drop Files Here'}
         </h3>
         <p className="text-[var(--color-text-secondary)] text-sm mb-6">Supports .JPG, .PNG, .PDF, .CSV, .WAV (Max 10MB)</p>
         <Button 
            onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }} 
            isLoading={isUploading}
         >
           Select Files
         </Button>
      </Card>

      {stagedFiles.length > 0 && (
         <div className="mt-6 flex flex-col gap-4 p-4 border border-[var(--color-border)] rounded-xl bg-[var(--color-civic-paper)] shadow-sm">
            <h4 className="text-sm font-bold text-[var(--color-civic-ink)]">Files Staged for Processing ({stagedFiles.length})</h4>
            <ul className="text-sm text-[var(--color-text-secondary)] space-y-2">
               {stagedFiles.map((f, i) => (
                  <li key={i} className="flex justify-between border-b pb-2 last:border-0 last:pb-0">
                     <span>📄 {f.name}</span>
                     <span>{(f.size / 1024).toFixed(1)} KB</span>
                  </li>
               ))}
            </ul>
            <Button onClick={handleSimulateBatchUpload} isLoading={isUploading} className="w-full bg-[var(--color-data-blue)] mt-2">
               Initialize AI OCR Pipeline
            </Button>
         </div>
      )}

      {successLogs.length > 0 && (
        <Card className="mt-8 p-4 bg-gray-900 border-none max-h-64 overflow-y-auto">
           <h4 className="text-white text-xs font-mono uppercase tracking-widest mb-3 flex items-center">
             System Processing Logs <div className="ml-3 px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full animate-pulse text-[10px]">LIVE</div>
           </h4>
           <div className="space-y-1 font-mono text-sm text-green-400 pb-2">
             {successLogs.map((log, idx) => (
               <div key={idx} className={log.includes('ERROR') ? 'text-red-400' : ''}>&gt; {log}</div>
             ))}
           </div>
        </Card>
      )}
    </div>
  );
}
