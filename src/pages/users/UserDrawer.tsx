import React, { useEffect } from 'react';
import { Drawer, IconButton, Button, TextField, MenuItem, Checkbox, FormControlLabel, FormGroup, CircularProgress } from '@mui/material';
import { X, Save, Trash2 } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api';
import { toast } from 'sonner';

const userSchema = z.object({
  fullName: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  password: z.string().optional(),
  role: z.string().min(1, 'Role is required'),
  status: z.string(),
});

type UserFormData = z.infer<typeof userSchema>;

export const UserDrawer: React.FC<{open: boolean, onClose: () => void, user?: any}> = ({ open, onClose, user }) => {
  const isEditing = !!user;
  const queryClient = useQueryClient();

  const { control, handleSubmit, reset, formState: { errors } } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: { fullName: '', email: '', password: '', role: 'Viewer', status: 'Active' }
  });

  useEffect(() => { 
    if (user) reset({ ...user, password: '' }); 
    else reset({ fullName: '', email: '', password: '', role: 'Viewer', status: 'Active' }); 
  }, [user, reset]);

  const mutation = useMutation({
    mutationFn: async (data: UserFormData) => {
      if (isEditing) {
        const payload = { ...data };
        if (!payload.password) delete payload.password; // Don't send empty password on update
        return await api.put(`/users/${user._id}`, payload);
      }
      return await api.post('/users', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success(`User ${isEditing ? 'updated' : 'created'} successfully`);
      onClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => await api.delete(`/users/${user._id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User deleted successfully');
      onClose();
    }
  });

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ className: "w-full max-w-md bg-background/95 backdrop-blur-xl border-l border-border/50", style: { width: '100%', maxWidth: '448px' } }}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 border-b border-border/50">
          <h2 className="text-xl font-semibold text-foreground">{isEditing ? 'Edit User' : 'Add New User'}</h2>
          <IconButton onClick={onClose} size="small"><X size={20} /></IconButton>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <form id="user-form" onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
            <Controller name="fullName" control={control} render={({ field }) => <TextField {...field} label="Full Name" fullWidth size="small" error={!!errors.fullName} helperText={errors.fullName?.message} />} />
            <Controller name="email" control={control} render={({ field }) => <TextField {...field} type="email" label="Email Address" fullWidth size="small" error={!!errors.email} helperText={errors.email?.message} />} />
            <Controller name="password" control={control} render={({ field }) => <TextField {...field} type="password" label={isEditing ? "New Password (Leave blank to keep current)" : "Password"} fullWidth size="small" error={!!errors.password} helperText={errors.password?.message} />} />
            <Controller name="role" control={control} render={({ field }) => (
              <TextField {...field} select label="Role Assignment" fullWidth size="small">
                <MenuItem value="Admin">Administrator</MenuItem>
                <MenuItem value="Manager">Manager</MenuItem>
                <MenuItem value="Editor">Editor</MenuItem>
                <MenuItem value="Viewer">Viewer</MenuItem>
              </TextField>
            )} />
            <Controller name="status" control={control} render={({ field }) => (
              <TextField {...field} select label="Account Status" fullWidth size="small">
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Suspended">Suspended</MenuItem>
              </TextField>
            )} />
          </form>

          <div className="mt-8">
            <h4 className="font-medium text-foreground mb-3 text-sm">Permission Matrix Preview</h4>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl border border-border/50">
              <FormGroup>
                <FormControlLabel control={<Checkbox size="small" defaultChecked />} label="View Dashboards" />
                <FormControlLabel control={<Checkbox size="small" defaultChecked />} label="Manage Users" />
                <FormControlLabel control={<Checkbox size="small" />} label="Approve POs" />
                <FormControlLabel control={<Checkbox size="small" defaultChecked />} label="Generate Invoices" />
              </FormGroup>
            </div>
          </div>
        </div>
        <div className="p-6 border-t border-border/50 flex justify-end gap-3 bg-slate-50/50 dark:bg-slate-900/50 justify-between">
          {isEditing ? <Button color="error" disabled={deleteMutation.isPending} startIcon={<Trash2 size={16} />} onClick={() => window.confirm('Delete user?') && deleteMutation.mutate()}>{deleteMutation.isPending ? 'Deleting...' : 'Delete'}</Button> : <div></div>}
          <div className="flex gap-3">
            <Button variant="outlined" onClick={onClose} disabled={mutation.isPending}>Cancel</Button>
            <Button type="submit" form="user-form" variant="contained" disabled={mutation.isPending} startIcon={mutation.isPending ? <CircularProgress size={16} color="inherit" /> : <Save size={16} />}>
              {mutation.isPending ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </div>
    </Drawer>
  );
};
