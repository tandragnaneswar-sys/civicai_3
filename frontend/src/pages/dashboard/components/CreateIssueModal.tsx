import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../lib/firebase";
import { useAuth } from "../../../contexts/AuthContext";
import { Button, Input, Select, Textarea } from "../../../components/ui";
import { X } from "lucide-react";

const issueSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.string().min(1, "Please select a category"),
  urgency: z.string().min(1, "Please select urgency level"),
  lat: z.string().optional(),
  lng: z.string().optional(),
});

type IssueValues = z.infer<typeof issueSchema>;

interface CreateIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateIssueModal({ isOpen, onClose }: CreateIssueModalProps) {
  const { orgId } = useAuth();
  
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<IssueValues>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      category: "Infrastructure",
      urgency: "5"
    }
  });

  if (!isOpen) return null;

  const onSubmit = async (data: IssueValues) => {
    if (!orgId) return;

    try {
      await addDoc(collection(db, "issues"), {
        orgId,
        title: data.title,
        description: data.description,
        category: data.category,
        urgency_score: parseInt(data.urgency),
        status: "open",
        source_type: "manual",
        location: {
          lat: parseFloat(data.lat || "19.0760"),
          lng: parseFloat(data.lng || "72.8777")
        },
        created_at: serverTimestamp()
      });

      // Add to activity feed
      await addDoc(collection(db, "activities"), {
        orgId,
        title: "Manual Issue Created",
        description: data.title,
        type: "report",
        timestamp: serverTimestamp()
      });

      reset();
      onClose();
    } catch (error) {
      console.error("Error creating issue:", error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-civic-ink/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg rounded-2xl bg-surface shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between border-b border-border p-6 bg-surface-elevated">
          <h2 className="text-xl font-display font-bold text-civic-ink">Create Manual Issue</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-border transition-colors">
            <X className="h-5 w-5 text-text-secondary" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-sm font-medium text-text-primary">Issue Title</label>
            <Input placeholder="e.g. Broken water main at Cross St" {...register("title")} error={!!errors.title} />
            {errors.title && <p className="text-xs text-urgent-red">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-text-primary">Category</label>
              <Select {...register("category")}>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Health">Health</option>
                <option value="Safety">Safety</option>
                <option value="Education">Education</option>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-text-primary">Urgency (1-10)</label>
              <Select {...register("urgency")}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => (
                  <option key={n} value={n.toString()}>{n}</option>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium text-text-primary">Detailed Description</label>
            <Textarea 
              placeholder="Describe the issue in detail..." 
              className="h-24" 
              {...register("description")} 
              error={!!errors.description} 
            />
            {errors.description && <p className="text-xs text-urgent-red">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-text-primary">Latitude</label>
              <Input placeholder="19.0760" {...register("lat")} />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium text-text-primary">Longitude</label>
              <Input placeholder="72.8777" {...register("lng")} />
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <Button variant="secondary" type="button" onClick={onClose} className="flex-1">Cancel</Button>
            <Button variant="primary" type="submit" disabled={isSubmitting} className="flex-1">
              {isSubmitting ? "Creating..." : "Save Issue"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
