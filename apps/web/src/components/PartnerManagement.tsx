import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Partner } from '../types';
import { api } from '../lib/api';
import { useApi } from '../lib/useApi';
import { GoogleGenAI, Type } from "@google/genai";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Search, 
  Plus, 
  Phone, 
  Send, 
  Mail, 
  Building2, 
  Calendar, 
  Coffee, 
  Users, 
  MessageSquare,
  MoreVertical,
  ExternalLink,
  Clock,
  Eye,
  UserPlus,
  Camera,
  X
} from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function PartnerManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {data: partners, loading, error, reload} = useApi<Partner[]>('/api/partners');
  const [isScanning, setIsScanning] = useState(false);
  const scanInputRef = useRef<HTMLInputElement>(null);

  const [newPartner, setNewPartner] = useState<Partial<Partner>>({
    name: '',
    company: '',
    position: '',
    email: '',
    telephone: '',
    telegram: '',
    role: 'Partner',
    avatar: '',
  });

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const filteredPartners = (partners ?? []).filter(partner =>
    partner.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (partner.company ?? '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreviewImage(result);
        setNewPartner({ ...newPartner, avatar: result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleScanNameCard = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: [
            {
              inlineData: {
                mimeType: file.type,
                data: base64Data,
              },
            },
            {
              text: "Extract information from this business card. Return a JSON object with the following fields: name, company, position, email, telephone, telegram. If a field is not found, use an empty string.",
            },
          ],
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                company: { type: Type.STRING },
                position: { type: Type.STRING },
                email: { type: Type.STRING },
                telephone: { type: Type.STRING },
                telegram: { type: Type.STRING },
              },
              required: ["name", "company", "position", "email", "telephone", "telegram"],
            },
          },
        });

        const extractedData = JSON.parse(response.text);
        setNewPartner(prev => ({
          ...prev,
          ...extractedData
        }));
      } catch (error) {
        console.error("Error scanning name card:", error);
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddPartner = async () => {
    if (!newPartner.name || !newPartner.email) return;
    try {
      await api.post('/api/partners', {
        name: newPartner.name,
        email: newPartner.email,
        company: newPartner.company || null,
        position: newPartner.position || null,
        telephone: newPartner.telephone || null,
        telegram: newPartner.telegram || null,
        role: newPartner.role || 'Partner',
        avatar: newPartner.avatar || null,
      });
      reload();
    } catch (err) {
      console.error('Failed to save partner:', err);
      alert('Failed to save partner: ' + (err instanceof Error ? err.message : String(err)));
      return;
    }
    setIsAddDialogOpen(false);
    setNewPartner({
      name: '',
      company: '',
      position: '',
      email: '',
      telephone: '',
      telegram: '',
      role: 'Partner',
      avatar: '',
    });
    setPreviewImage(null);
  };

  if (loading) return <div className="p-6 text-muted-foreground">Loading partners…</div>;
  if (error) return <div className="p-6 text-red-600">Failed to load partners: {error}</div>;

  return (
    <div className="space-y-6 p-6 animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Partner & Leader Management</h1>
          <p className="text-muted-foreground">Maintain and grow relationships with key industry leaders and partners.</p>
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) {
            setPreviewImage(null);
            setNewPartner({
              name: '',
              company: '',
              position: '',
              email: '',
              telephone: '',
              telegram: '',
              role: 'Partner',
              avatar: '',
            });
          }
        }}>
          <DialogTrigger render={
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="mr-2 h-4 w-4" /> Add Partner
            </Button>
          } />
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-blue-600" />
                  Add New Partner
                </div>
                <div className="flex items-center gap-2">
                  <input 
                    type="file" 
                    className="hidden" 
                    ref={scanInputRef} 
                    accept="image/*"
                    capture="environment"
                    onChange={handleScanNameCard}
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-8 text-[10px] bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                    onClick={() => scanInputRef.current?.click()}
                    disabled={isScanning}
                  >
                    <Camera className="h-3.5 w-3.5 mr-1.5" />
                    {isScanning ? 'Scanning...' : 'Scan Card'}
                  </Button>
                </div>
              </DialogTitle>
              <DialogDescription>
                Enter the details of the new partner or industry leader.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="flex flex-col items-center gap-4 mb-4">
                <div className="relative group">
                  <Avatar className="h-24 w-24 border-2 border-muted">
                    <AvatarImage src={previewImage || ''} />
                    <AvatarFallback className="text-2xl">
                      <Camera className="h-8 w-8 text-muted-foreground" />
                    </AvatarFallback>
                  </Avatar>
                  <Button 
                    variant="secondary" 
                    size="icon" 
                    className="absolute bottom-0 right-0 h-8 w-8 rounded-full shadow-lg"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  {previewImage && (
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full shadow-lg"
                      onClick={() => {
                        setPreviewImage(null);
                        setNewPartner({ ...newPartner, avatar: '' });
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
                <input 
                  type="file" 
                  className="hidden" 
                  ref={fileInputRef} 
                  accept="image/*"
                  onChange={handleImageChange}
                />
                <p className="text-[10px] text-muted-foreground">Click to upload profile picture</p>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">Full Name</Label>
                <Input 
                  id="name" 
                  className="col-span-3" 
                  value={newPartner.name}
                  onChange={(e) => setNewPartner({...newPartner, name: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="position" className="text-right">Position</Label>
                <Input 
                  id="position" 
                  className="col-span-3" 
                  value={newPartner.position}
                  onChange={(e) => setNewPartner({...newPartner, position: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="company" className="text-right">Company</Label>
                <Input 
                  id="company" 
                  className="col-span-3" 
                  value={newPartner.company}
                  onChange={(e) => setNewPartner({...newPartner, company: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="role" className="text-right">Role</Label>
                <div className="col-span-3">
                  <Select 
                    value={newPartner.role} 
                    onValueChange={(v) => setNewPartner({...newPartner, role: v as any})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Partner">Partner</SelectItem>
                      <SelectItem value="Leader">Leader</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Separator className="my-2" />
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">Email</Label>
                <Input 
                  id="email" 
                  type="email"
                  className="col-span-3" 
                  value={newPartner.email}
                  onChange={(e) => setNewPartner({...newPartner, email: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phone" className="text-right">Phone</Label>
                <Input 
                  id="phone" 
                  className="col-span-3" 
                  value={newPartner.telephone}
                  onChange={(e) => setNewPartner({...newPartner, telephone: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="telegram" className="text-right">Telegram</Label>
                <Input 
                  id="telegram" 
                  className="col-span-3" 
                  value={newPartner.telegram}
                  onChange={(e) => setNewPartner({...newPartner, telegram: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddPartner}>Save Partner</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input 
            placeholder="Search by name or company..." 
            className="pl-9 bg-background shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPartners.map((partner) => (
          <Card 
            key={partner.id} 
            className="group relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer border-muted/60 bg-gradient-to-br from-background to-muted/20"
            onClick={() => navigate(`/partner-tasks/${partner.id}`)}
          >
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150 duration-500" />
            
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <Avatar className="h-16 w-16 border-2 border-background shadow-md ring-2 ring-blue-600/10">
                      <AvatarImage src={partner.avatar} className="object-cover" />
                      <AvatarFallback className="bg-blue-50 text-blue-600 font-bold text-xl">
                        {partner.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1">
                      <Badge className="h-5 px-1.5 text-[10px] uppercase tracking-wider font-bold shadow-sm" variant={partner.role === 'Leader' ? 'default' : 'secondary'}>
                        {partner.role}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-bold text-lg leading-tight group-hover:text-blue-600 transition-colors">{partner.name}</h3>
                    <p className="text-xs font-medium text-blue-600/80 uppercase tracking-wide">{partner.position}</p>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <ExternalLink className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/30 p-2 rounded-lg">
                  <Building2 className="h-4 w-4 text-blue-600/70" />
                  <span className="font-semibold text-foreground truncate">{partner.company}</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  <div className="flex items-center gap-3 text-xs group/item">
                    <div className="h-7 w-7 rounded-full bg-blue-50 flex items-center justify-center group-hover/item:bg-blue-100 transition-colors">
                      <Phone className="h-3.5 w-3.5 text-blue-600" />
                    </div>
                    <span className="text-muted-foreground group-hover/item:text-foreground transition-colors">{partner.telephone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs group/item">
                    <div className="h-7 w-7 rounded-full bg-blue-50 flex items-center justify-center group-hover/item:bg-blue-100 transition-colors">
                      <Mail className="h-3.5 w-3.5 text-blue-600" />
                    </div>
                    <span className="text-muted-foreground group-hover/item:text-foreground transition-colors truncate">{partner.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs group/item">
                    <div className="h-7 w-7 rounded-full bg-blue-50 flex items-center justify-center group-hover/item:bg-blue-100 transition-colors">
                      <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
                    </div>
                    <span className="text-blue-600 font-medium">{partner.telegram}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-muted/50 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">
                  <Clock className="h-3 w-3" />
                  Last active: 2 days ago
                </div>
                <div className="flex items-center gap-1 text-blue-600 text-xs font-bold group-hover:translate-x-1 transition-transform">
                  View Profile
                  <Eye className="h-3 w-3" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPartners.length === 0 && (
        <div className="text-center py-20 bg-muted/10 rounded-2xl border-2 border-dashed border-muted">
          <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold">No partners found</h3>
          <p className="text-muted-foreground">Try adjusting your search terms or add a new partner.</p>
        </div>
      )}
    </div>
  );
}
