import React, { useState } from 'react';
import { PageHeader } from '../../components/ui/PageHeader';
import { Tabs, Tab, TextField, Button, Switch, FormControlLabel, Divider, FormGroup } from '@mui/material';
import { Building, Moon, Bell, Shield, Save } from 'lucide-react';
import { useThemeContext } from '../../theme/ThemeContext';
import { toast } from 'sonner';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other} className="pt-6">
      {value === index && children}
    </div>
  );
};

export const Settings = () => {
  const [tabValue, setTabValue] = useState(0);
  const { mode, toggleTheme } = useThemeContext();
  const isDarkMode = mode === 'dark';
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <PageHeader title="System Settings" description="Manage company profile, appearance, and security" />

      <div className="glass-card p-6 border border-border/50 min-h-[60vh]">
        <Tabs value={tabValue} onChange={(_, nv) => setTabValue(nv)} variant="scrollable" scrollButtons="auto" className="border-b border-border/50">
          <Tab icon={<Building size={18} className="mb-1" />} label="Company Profile" />
          <Tab icon={<Moon size={18} className="mb-1" />} label="Appearance" />
          <Tab icon={<Bell size={18} className="mb-1" />} label="Notifications" />
          <Tab icon={<Shield size={18} className="mb-1" />} label="Security" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <div className="space-y-6 max-w-md">
            <div><h3 className="text-lg font-medium text-foreground">Company Information</h3><p className="text-sm text-muted-foreground mb-4">Update your basic company details.</p></div>
            <TextField label="Company Name" defaultValue="Skybirsk Enterprises" fullWidth size="small" />
            <TextField label="Support Email" defaultValue="support@skybirsk.com" fullWidth size="small" />
            <TextField label="Business Address" defaultValue="123 Tech Boulevard, Innovation City" fullWidth multiline rows={3} size="small" />
            <Button variant="contained" startIcon={<Save size={16} />} onClick={() => toast.success('Company profile updated successfully')}>Save Changes</Button>
          </div>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <div className="space-y-6 max-w-md">
            <div><h3 className="text-lg font-medium text-foreground">Theme Settings</h3><p className="text-sm text-muted-foreground mb-4">Customize the application appearance.</p></div>
            <div className="p-4 border border-border/50 rounded-xl flex items-center justify-between">
              <div><p className="font-medium text-foreground">Dark Mode</p><p className="text-sm text-muted-foreground">Toggle dark theme across the application</p></div>
              <Switch checked={isDarkMode} onChange={toggleTheme} color="primary" />
            </div>
          </div>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <div className="space-y-6 max-w-md">
            <div><h3 className="text-lg font-medium text-foreground">Notification Preferences</h3><p className="text-sm text-muted-foreground mb-4">Manage how you receive alerts.</p></div>
            <FormGroup>
              <FormControlLabel control={<Switch defaultChecked color="primary" />} label="Email notifications for new Sales Orders" />
              <FormControlLabel control={<Switch defaultChecked color="primary" />} label="Email notifications for GRN approvals" />
              <FormControlLabel control={<Switch color="primary" />} label="Weekly summary reports" />
            </FormGroup>
            <Button variant="contained" startIcon={<Save size={16} />} onClick={() => toast.success('Notification preferences saved')}>Save Preferences</Button>
          </div>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <div className="space-y-6 max-w-md">
            <div><h3 className="text-lg font-medium text-foreground">Security Settings</h3><p className="text-sm text-muted-foreground mb-4">Manage authentication and sessions.</p></div>
            <div className="space-y-4">
              <Button variant="outlined" color="primary" fullWidth onClick={() => toast.info('Password reset instructions sent to your email')}>Change Password</Button>
              <Button variant="outlined" color="primary" fullWidth onClick={() => toast.info('2FA setup instructions sent to your email')}>Enable Two-Factor Authentication</Button>
              <Divider />
              <Button variant="outlined" color="error" fullWidth onClick={() => {
                toast.success('All active sessions terminated');
                logout();
                navigate('/login');
              }}>Log Out All Active Sessions</Button>
            </div>
          </div>
        </TabPanel>
      </div>
    </div>
  );
};
