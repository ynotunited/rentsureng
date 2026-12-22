'use client';

import { MainLayout } from '@/components/layout/main-layout';
import { api } from '@/lib/api';
import { API_ROUTES } from '@/lib/constants';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardTitle, CardDescription, CardHeader, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

interface Document {
  id: string;
  name: string;
  type: string;
  category: string;
  size: number;
  mimeType: string;
  url: string;
  thumbnailUrl?: string;
  applicationId?: string;
  propertyId?: string;
  uploadedAt: Date;
  expiresAt?: Date;
  verified: boolean;
  tags: string[];
}

const DOCUMENT_CATEGORIES = [
  'IDENTITY',
  'INCOME_PROOF',
  'EMPLOYMENT',
  'RENTAL_HISTORY',
  'CREDIT_REPORT',
  'BANK_STATEMENT',
  'REFERENCE_LETTER',
  'LEASE_AGREEMENT',
  'INSURANCE',
  'OTHER',
] as const;

const DOCUMENT_TYPES = [
  'pdf',
  'doc',
  'docx',
  'jpg',
  'jpeg',
  'png',
  'heic',
] as const;

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('all');
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [uploadingFile, setUploadingFile] = useState<File | null>(null);
  const [uploadCategory, setUploadCategory] = useState<string>('');
  const [uploadTags, setUploadTags] = useState('');

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (categoryFilter) params.append('category', categoryFilter);
      if (typeFilter) params.append('type', typeFilter);
      if (activeTab !== 'all') params.append('tab', activeTab);

      const response = await api.get<{
        items: Array<{
          id: string;
          name: string;
          type: string;
          category: string;
          size: number;
          mimeType: string;
          url: string;
          thumbnailUrl?: string;
          applicationId?: string;
          propertyId?: string;
          uploadedAt: string;
          expiresAt?: string;
          verified: boolean;
          tags: string[];
        }>;
        total: number;
      }>(`${API_ROUTES.DOCUMENTS.LIST}?${params.toString()}`);

      if (response.success && response.data) {
        setDocuments(response.data.items.map((d: any) => ({
          ...d,
          size: d.size,
          uploadedAt: new Date(d.uploadedAt),
          expiresAt: d.expiresAt ? new Date(d.expiresAt) : undefined,
        })));
      } else {
        setError(response.error || 'Failed to load documents');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadingFile(file);
      setUploadDialogOpen(true);
    }
  };

  const handleUpload = async () => {
    if (!uploadingFile) return;

    const formData = new FormData();
    formData.append('file', uploadingFile);
    if (uploadCategory) formData.append('category', uploadCategory);
    if (uploadTags) formData.append('tags', uploadTags);

    try {
      const response = await api.post(API_ROUTES.DOCUMENTS.UPLOAD, formData);
      if (response.success) {
        setUploadDialogOpen(false);
        setUploadingFile(null);
        setUploadCategory('');
        setUploadTags('');
        loadDocuments();
      } else {
        setError(response.error || 'Failed to upload document');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  const handleDelete = async (documentId: string) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const response = await api.delete(API_ROUTES.DOCUMENTS.DELETE(documentId));
      if (response.success) {
        setDocuments(prev => prev.filter(d => d.id !== documentId));
      } else {
        setError(response.error || 'Failed to delete document');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  const handleShare = async (documentId: string) => {
    // Would open share modal
    console.log('Share document:', documentId);
  };

  const handleVerify = async (documentId: string) => {
    try {
      const response = await api.post(API_ROUTES.DOCUMENTS.VERIFY(documentId));
      if (response.success) {
        setDocuments(prev => prev.map(d =>
          d.id === documentId ? { ...d, verified: true } : d
        ));
      } else {
        setError(response.error || 'Failed to verify document');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    }
  };

  const getCategoryLabel = (category: string) => {
    return category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) {
      return (
        <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    }
    if (mimeType === 'application/pdf') {
      return (
        <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      );
    }
    if (mimeType.includes('word') || mimeType.includes('document')) {
      return (
        <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      );
    }
    return (
      <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
      </svg>
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const isExpired = (doc: Document) => {
    return doc.expiresAt && new Date() > doc.expiresAt;
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = !categoryFilter || doc.category === categoryFilter;
    const matchesType = !typeFilter || doc.type === typeFilter;
    return matchesSearch && matchesCategory && matchesType;
  });

  const tabCounts = {
    all: documents.length,
    'my-documents': documents.filter(d => !d.applicationId && !d.propertyId).length,
    shared: documents.filter(d => d.applicationId || d.propertyId).length,
    expired: documents.filter(d => isExpired(d)).length,
  };

  if (isLoading) {
    return (
      <MainLayout title="Documents" showSidebar={false}>
        <div className="min-h-screen bg-white py-24">
          <div className="max-w-7xl mx-auto px-4">
            <div className="animate-bounce flex items-center justify-center h-20 text-slate-300">
              Loading documents...
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout title="Documents" showSidebar={false}>
      <div className="min-h-screen bg-slate-50">
        {/* Header */}
        <div className="bg-white border-b border-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Documents</h1>
                <p className="text-slate-500">Manage your documents and verifications</p>
              </div>
              <Button onClick={() => { setUploadingFile(null); setUploadDialogOpen(true); document.getElementById('file-input')?.click(); }}>
                <input
                  id="file-input"
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.heic"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Upload Document
              </Button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardTitle>Total Documents</CardTitle>
              <CardDescription className="text-2xl font-bold">{tabCounts.all}</CardDescription>
            </Card>
            <Card>
              <CardTitle>My Documents</CardTitle>
              <CardDescription className="text-2xl font-bold">{tabCounts['my-documents']}</CardDescription>
            </Card>
            <Card>
              <CardTitle>Shared</CardTitle>
              <CardDescription className="text-2xl font-bold">{tabCounts.shared}</CardDescription>
            </Card>
            <Card>
              <CardTitle>Expired</CardTitle>
              <CardDescription className="text-2xl font-bold text-red-600">{tabCounts.expired}</CardDescription>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({tabCounts.all})</TabsTrigger>
              <TabsTrigger value="my-documents">My Documents ({tabCounts['my-documents']})</TabsTrigger>
              <TabsTrigger value="shared">Shared ({tabCounts.shared})</TabsTrigger>
              <TabsTrigger value="expired">Expired ({tabCounts.expired})</TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <Input
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Categories</SelectItem>
                {DOCUMENT_CATEGORIES.map(cat => (
                  <SelectItem key={cat} value={cat}>{getCategoryLabel(cat)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                {DOCUMENT_TYPES.map(type => (
                  <SelectItem key={type} value={type}>{type.toUpperCase()}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Documents Grid */}
          <div className="space-y-4">
            {filteredDocuments.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <svg className="w-12 h-12 mx-auto text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">No documents found</h3>
                  <p className="text-slate-500 mb-4">
                    {searchQuery || categoryFilter || typeFilter
                      ? 'Try adjusting your filters'
                      : 'Upload your first document to get started'}
                  </p>
                  {!searchQuery && !categoryFilter && !typeFilter && (
                    <Button onClick={() => { setUploadingFile(null); setUploadDialogOpen(true); document.getElementById('file-input')?.click(); }}>
                      Upload Document
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredDocuments.map((document) => (
                  <Card
                    key={document.id}
                    className={`relative hover:shadow-lg transition-shadow ${isExpired(document) ? 'border-rose-200 bg-rose-50' : ''}`}
                  >
                    {isExpired(document) && (
                      <div className="absolute top-2 right-2 z-10">
                        <Badge variant="destructive" className="text-xs">Expired</Badge>
                      </div>
                    )}
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-14 h-14 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          {document.thumbnailUrl ? (
                            <img src={document.thumbnailUrl} alt={document.name} className="w-full h-full object-cover rounded-xl" />
                          ) : (
                            getFileIcon(document.mimeType)
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-slate-900 truncate">{document.name}</h4>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span>{formatFileSize(document.size)}</span>
                            <span>·</span>
                            <span>{document.type.toUpperCase()}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="outline" className="text-xs">
                          {getCategoryLabel(document.category)}
                        </Badge>
                        {document.verified && (
                          <Badge variant="success" className="text-xs">Verified</Badge>
                        )}
                        {document.applicationId && (
                          <Badge variant="info" className="text-xs">Application</Badge>
                        )}
                        {document.propertyId && (
                          <Badge variant="secondary" className="text-xs">Property</Badge>
                        )}
                      </div>

                      {document.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {document.tags.slice(0, 3).map(tag => (
                            <span key={tag} className="px-2 py-0.5 text-xs bg-slate-100 text-slate-600 rounded">
                              {tag}
                            </span>
                          ))}
                          {document.tags.length > 3 && (
                            <span className="px-2 py-0.5 text-xs bg-slate-100 text-slate-400 rounded">
                              +{document.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <time className="text-xs text-slate-400">
                          {document.uploadedAt.toLocaleDateString()}
                        </time>
                        <DropdownMenu>
                          <DropdownMenuTrigger>
                            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-600">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                              </svg>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="right">
                            <DropdownMenuItem onClick={() => window.open(document.url, '_blank')}>
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                              </svg>
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => window.open(document.url, '_blank')}>
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                              </svg>
                              Download
                            </DropdownMenuItem>
                            {!document.verified && (
                              <DropdownMenuItem onClick={() => handleVerify(document.id)}>
                                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Verify
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => handleShare(document.id)}>
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                              </svg>
                              Share
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-rose-600" onClick={() => handleDelete(document.id)}>
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Upload Dialog */}
        {uploadDialogOpen && uploadingFile && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Upload Document</CardTitle>
                <CardDescription>{uploadingFile.name} ({formatFileSize(uploadingFile.size)})</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Category</Label>
                  <Select value={uploadCategory} onValueChange={setUploadCategory}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{getCategoryLabel(cat)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="tags">Tags (comma separated)</Label>
                  <Input
                    id="tags"
                    value={uploadTags}
                    onChange={(e) => setUploadTags(e.target.value)}
                    placeholder="e.g., lease, 2024, important"
                    className="mt-1"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => { setUploadDialogOpen(false); setUploadingFile(null); }}>
                  Cancel
                </Button>
                <Button onClick={handleUpload}>Upload</Button>
              </CardFooter>
            </Card>
          </div>
        )}
      </div>
    </MainLayout>
  );
}