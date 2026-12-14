import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { profileInfoSchema } from "@/features/auth/components/ProfileHelper";

const FIELDS = [
  { name: "email", label: "Email", type: "email", maxLength: 254 },
  { name: "phone", label: "Phone", type: "tel", maxLength: 15 },
  { name: "bio", label: "Bio", type: "text", maxLength: 200 },
  { name: "next_surf", label: "Goal", type: "text", maxLength: 200 },
];

export default function AdminEditUserDialog({
  profile,
  moderationInfo,
  sendAdminRequest,
  onSaved,
  onClose, })
{
    const [form, setForm] = useState({
        email: moderationInfo?.email ?? "",
        phone: moderationInfo?.phone ?? "",
        bio: profile?.bio ?? "",
        next_surf: profile?.next_surf ?? "",});
    
    const [saving, setSaving] = useState(false);
    
    function handleChange(event)
    {
      const { name, value } = event.target;

      setForm((current) => ({
        ...current,
        [name]: value,
      }));
    }
    
    async function handleSubmit(event) {
        event.preventDefault();

        if (saving) return;

        const result = profileInfoSchema.safeParse(form);

        if (!result.success) {
          toast.error(result.error.issues[0]?.message
            || "Please check the form.");
          return;
        }

        const payload = {
          ...(result.data.email && { email: result.data.email }),
          phone: result.data.phone ?? "",
          bio: result.data.bio ?? "",
          next_surf: result.data.next_surf ?? "",
        };

        setSaving(true);

        try {
          const updatedUser = await sendAdminRequest(
            `/auth/users/${profile.id}`, "PATCH", payload);
          onSaved(updatedUser);
          toast.success("User updated.");
          onClose();
        } 
        catch (err) {
          toast.error(err.message || "Could not update the user.");
        }
        finally {
          setSaving(false);
        }
  }
  return (
    <Dialog
      open
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent className="bg-black sm:max-w-md">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <DialogHeader>
            <DialogTitle>
              Edit {profile.username}
            </DialogTitle>

            <DialogDescription>
              The user will get a notification about this change.
            </DialogDescription>
          </DialogHeader>

          {/* Display the four editable fields. */}
          {FIELDS.map((field) => (
            <div
              key={field.name}
              className="flex flex-col gap-1.5"
            >
              <Label htmlFor={`admin-edit-${field.name}`}>
                {field.label}
              </Label>

              <Input
                id={`admin-edit-${field.name}`}
                name={field.name}
                type={field.type}
                maxLength={field.maxLength}
                value={form[field.name]}
                onChange={handleChange}
                disabled={saving}
              />
            </div>
          ))}

          {/* Popup buttons. */}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}