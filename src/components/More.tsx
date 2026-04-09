import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Package, Share2, Users, UserPlus, Settings, FileText, Search, Plus, MoreVertical, ExternalLink } from 'lucide-react';

export default function More() {
  return (
    <div className="space-y-6 p-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Management & Settings</h1>
          <p className="text-muted-foreground">Configure your marketing ecosystem and account settings.</p>
        </div>
      </div>

      <Tabs defaultValue="products" className="space-y-4">
        <TabsList className="bg-muted p-1">
          <TabsTrigger value="products" className="flex items-center gap-2">
            <Package className="h-4 w-4" /> Products
          </TabsTrigger>
          <TabsTrigger value="channels" className="flex items-center gap-2">
            <Share2 className="h-4 w-4" /> Channels
          </TabsTrigger>
          <TabsTrigger value="influencers" className="flex items-center gap-2">
            <Users className="h-4 w-4" /> Influencers
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" /> Sub Users
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" /> Settings
          </TabsTrigger>
          <TabsTrigger value="tcs" className="flex items-center gap-2">
            <FileText className="h-4 w-4" /> T&Cs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Product & Service Management</CardTitle>
                <CardDescription>Manage your product catalog and service offerings.</CardDescription>
              </div>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" /> Add Product
              </Button>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[
                      { name: 'SaaS Platform v2.0', category: 'Software', status: 'Live', price: '$99/mo' },
                      { name: 'Enterprise API Access', category: 'Service', status: 'Beta', price: '$499/mo' },
                      { name: 'Mobile App Add-on', category: 'Software', status: 'Live', price: '$19/mo' },
                    ].map((product, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{product.category}</TableCell>
                        <TableCell>
                          <Badge variant={product.status === 'Live' ? 'default' : 'secondary'}>{product.status}</Badge>
                        </TableCell>
                        <TableCell>{product.price}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="channels" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { name: 'Google Ads', status: 'Active', reach: '1.2M', spend: '$42k' },
              { name: 'Facebook Ads', status: 'Active', reach: '850k', spend: '$28k' },
              { name: 'LinkedIn Ads', status: 'Paused', reach: '200k', spend: '$12k' },
              { name: 'Twitter (X) Ads', status: 'Active', reach: '450k', spend: '$8k' },
              { name: 'TikTok Ads', status: 'Active', reach: '2.1M', spend: '$15k' },
              { name: 'Email Marketing', status: 'Active', reach: '120k', spend: '$2k' },
            ].map((channel, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{channel.name}</CardTitle>
                    <Badge variant={channel.status === 'Active' ? 'default' : 'secondary'}>{channel.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-muted-foreground">Monthly Reach</span>
                    <span className="font-medium">{channel.reach}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-4">
                    <span className="text-muted-foreground">Monthly Spend</span>
                    <span className="font-medium">{channel.spend}</span>
                  </div>
                  <Button variant="outline" className="w-full text-xs h-8">
                    <ExternalLink className="mr-2 h-3 w-3" /> Channel Dashboard
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="influencers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Influencer Management</CardTitle>
              <CardDescription>Track and manage your influencer partnerships.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: 'Alex Rivera', niche: 'Tech/SaaS', followers: '450k', status: 'Active', campaign: 'Spring Launch' },
                  { name: 'Sarah Chen', niche: 'Business/Growth', followers: '1.2M', status: 'Negotiating', campaign: 'N/A' },
                  { name: 'Marcus Thorne', niche: 'Marketing', followers: '85k', status: 'Active', campaign: 'Webinar Series' },
                ].map((influencer, i) => (
                  <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600">
                        {influencer.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{influencer.name}</p>
                        <p className="text-xs text-muted-foreground">{influencer.niche} • {influencer.followers} followers</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden md:block">
                        <p className="text-xs font-medium">Campaign</p>
                        <p className="text-xs text-muted-foreground">{influencer.campaign}</p>
                      </div>
                      <Badge variant={influencer.status === 'Active' ? 'default' : 'secondary'}>{influencer.status}</Badge>
                      <Button variant="ghost" size="sm"><MoreVertical className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Team & Sub Users</CardTitle>
                <CardDescription>Manage team access and permissions.</CardDescription>
              </div>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <UserPlus className="mr-2 h-4 w-4" /> Invite Member
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { name: 'John Doe', email: 'john@example.com', role: 'Marketing Manager', status: 'Active' },
                  { name: 'Alice Smith', email: 'alice@example.com', role: 'Content Lead', status: 'Active' },
                  { name: 'Bob Wilson', email: 'bob@example.com', role: 'Data Analyst', status: 'Inactive' },
                ].map((user, i) => (
                  <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-600">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">{user.role}</span>
                      <Badge variant={user.status === 'Active' ? 'default' : 'secondary'}>{user.status}</Badge>
                      <Button variant="ghost" size="sm"><Settings className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>Update your profile and application preferences.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Full Name</label>
                  <Input defaultValue="CMO User" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email Address</label>
                  <Input defaultValue="cmo@example.com" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Company Name</label>
                  <Input defaultValue="Marketing Pro Inc." />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Timezone</label>
                  <Input defaultValue="UTC (GMT+0)" />
                </div>
              </div>
              <div className="flex justify-end">
                <Button className="bg-blue-600 hover:bg-blue-700">Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tcs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Terms & Conditions</CardTitle>
              <CardDescription>Last updated: January 2026</CardDescription>
            </CardHeader>
            <CardContent className="prose prose-sm max-w-none text-muted-foreground">
              <p>Welcome to CMO Task Master. By using our services, you agree to the following terms...</p>
              <h3 className="text-foreground font-bold mt-4">1. Data Privacy</h3>
              <p>We take your data privacy seriously. All marketing data and campaign insights are encrypted and stored securely.</p>
              <h3 className="text-foreground font-bold mt-4">2. Usage Rights</h3>
              <p>The platform is provided as-is for marketing management purposes. Users are responsible for the content of their campaigns.</p>
              <h3 className="text-foreground font-bold mt-4">3. Subscription</h3>
              <p>Subscription fees are billed monthly and are non-refundable after the 7-day trial period.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
