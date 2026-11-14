import { useState } from 'react';
import { MARKETPLACE_PURCHASING_ENABLED } from "@/lib/feature-availability";
import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams, Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Star, Eye, ShoppingCart, Heart, Share2, User, Calendar, Check, AlertCircle, Sparkles, FileText, Wand2, Workflow, Layers, ChevronLeft, CreditCard, Loader2 } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

type ContentType = 'prompt' | 'template' | 'persona' | 'workflow' | 'bundle' | 'summary' | 'analysis' | 'study_guide';
type AccessModel = 'one_time' | 'subscription' | 'credit' | 'free_preview';

interface ContentItem {
  id: number;
  creatorId: number;
  title: string;
  slug: string;
  summary: string;
  description: string | null;
  contentType: ContentType;
  accessModel: AccessModel;
  basePrice: string;
  creditCost: number;
  averageRating: string | null;
  reviewCount: number;
  viewCount: number;
  purchaseCount: number;
  coverImageUrl: string | null;
  previewContent: string | null;
  aiProvider: string | null;
  tierAccess: string[] | null;
  createdAt: string;
}

interface Creator {
  id: number;
  displayName: string;
  bio: string | null;
  isVerified: boolean;
  followerCount: number;
  totalSales: number;
}

interface Review {
  id: number;
  userId: number;
  rating: number;
  title: string | null;
  body: string | null;
  createdAt: string;
  userName?: string;
}

interface Version {
  id: number;
  versionNumber: string;
  changelog: string | null;
  createdAt: string;
}

const CONTENT_TYPES: Record<string, { label: string; icon: typeof Sparkles }> = {
  prompt: { label: 'AI Prompt', icon: Sparkles },
  template: { label: 'Template', icon: FileText },
  persona: { label: 'AI Persona', icon: Wand2 },
  workflow: { label: 'Workflow', icon: Workflow },
  bundle: { label: 'Bundle', icon: Layers },
  summary: { label: 'Summary', icon: FileText },
  analysis: { label: 'Analysis', icon: Sparkles },
  study_guide: { label: 'Study Guide', icon: FileText },
};

export default function ItemDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [paymentClientSecret, setPaymentClientSecret] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewBody, setReviewBody] = useState('');

  interface ItemDetailResponse {
    item: ContentItem;
    creator: Creator;
    reviews: Review[];
    currentVersion: Version | null;
  }

  const { data, isLoading, error } = useQuery<ItemDetailResponse>({
    queryKey: ['/api/marketplace/items', slug],
    enabled: !!slug,
  });

  const item = data?.item;
  const creator = data?.creator;
  const reviews = data?.reviews ?? [];
  const currentVersion = data?.currentVersion ?? null;

  const { data: accessData } = useQuery<{ hasAccess: boolean; eligibility: { eligible: boolean; reason?: string } }>({
    queryKey: ['/api/marketplace/items', item?.id, 'access'],
    enabled: !!item?.id,
  });

  const hasAccess = accessData?.hasAccess ?? false;
  const eligibility = accessData?.eligibility;

  const { data: favoritesData } = useQuery<{ favorites: { itemId: number }[] }>({
    queryKey: ['/api/marketplace/me/favorites'],
  });

  const isFavorited = (favoritesData?.favorites ?? []).some((f) => f.itemId === item?.id);

  interface PurchaseResponse {
    success?: boolean;
    purchase?: unknown;
    requiresPayment?: boolean;
    clientSecret?: string;
    amount?: number;
    itemId?: number;
    error?: string;
    creditsUsed?: number;
  }

  const purchaseMutation = useMutation({
    mutationFn: async (): Promise<PurchaseResponse> => {
      if (!MARKETPLACE_PURCHASING_ENABLED) throw new Error("Purchasing is coming soon.");
      const res = await apiRequest('POST', `/api/marketplace/items/${item?.id}/purchase`, { purchaseType: item?.accessModel });
      return res.json();
    },
    onSuccess: (data) => {
      if (!MARKETPLACE_PURCHASING_ENABLED) return;
      if (data.requiresPayment && data.clientSecret) {
        setPaymentClientSecret(data.clientSecret);
        setPaymentAmount(data.amount || 0);
      } else if (data.success) {
        queryClient.invalidateQueries({ queryKey: ['/api/marketplace/items', item?.id, 'access'] });
        queryClient.invalidateQueries({ queryKey: ['/api/marketplace/me/purchases'] });
        setPurchaseDialogOpen(false);
        setPaymentClientSecret(null);
        toast({ 
          title: 'Purchase successful!', 
          description: data.creditsUsed ? `${data.creditsUsed} credits used` : 'You now have access to this item.' 
        });
      }
    },
    onError: (error: Error) => {
      toast({ title: 'Purchase failed', description: error.message, variant: 'destructive' });
    },
  });

  const confirmPaymentMutation = useMutation({
    mutationFn: async (paymentIntentId: string) => {
      const res = await apiRequest('POST', `/api/marketplace/items/${item?.id}/confirm-purchase`, { paymentIntentId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/items', item?.id, 'access'] });
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/me/purchases'] });
      setPurchaseDialogOpen(false);
      setPaymentClientSecret(null);
      toast({ title: 'Payment successful!', description: 'You now have access to this item.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Payment failed', description: error.message, variant: 'destructive' });
    },
  });

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', `/api/marketplace/items/${item?.id}/favorite`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/me/favorites'] });
    },
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', `/api/marketplace/creators/${creator?.id}/follow`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/items', slug] });
    },
  });

  const reviewMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', `/api/marketplace/items/${item?.id}/review`, { rating: reviewRating, body: reviewBody || undefined });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/marketplace/items', slug] });
      setReviewBody('');
      toast({ title: 'Review submitted', description: 'Thank you for your feedback!' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  if (isLoading) {
    return <ItemDetailSkeleton />;
  }

  if (error || !item) {
    return (
      <div className="container mx-auto py-12 px-4 text-center" data-testid="item-not-found">
        <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Item Not Found</h1>
        <p className="text-gray-500 mb-6">The item you're looking for doesn't exist or has been removed.</p>
        <Link href="/marketplace">
          <Button>
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Marketplace
          </Button>
        </Link>
      </div>
    );
  }

  const typeConfig = CONTENT_TYPES[item.contentType];
  const TypeIcon = typeConfig.icon;
  const price = item.accessModel === 'credit'
    ? `${item.creditCost} credits`
    : item.accessModel === 'free_preview'
      ? 'Free'
      : `$${parseFloat(item.basePrice).toFixed(2)}`;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="item-detail-page">
      <div className="container mx-auto py-8 px-4">
        <Link href="/marketplace">
          <Button variant="ghost" className="mb-4" data-testid="button-back">
            <ChevronLeft className="w-4 h-4 mr-2" />
            Back to Marketplace
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 rounded-xl flex items-center justify-center">
              {item.coverImageUrl ? (
                <img src={item.coverImageUrl} alt={item.title} className="w-full h-full object-cover rounded-xl" />
              ) : (
                <TypeIcon className="w-24 h-24 text-primary/40" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">
                  <TypeIcon className="w-3 h-3 mr-1" />
                  {typeConfig.label}
                </Badge>
                {item.aiProvider && (
                  <Badge variant="outline">Works with {item.aiProvider}</Badge>
                )}
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{item.title}</h1>
              <p className="text-lg text-gray-600 dark:text-gray-400">{item.summary}</p>
            </div>

            <div className="flex items-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-1" data-testid="stat-rating">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                {item.averageRating ? parseFloat(item.averageRating).toFixed(1) : 'No ratings'} ({item.reviewCount} reviews)
              </span>
              <span className="flex items-center gap-1" data-testid="stat-views">
                <Eye className="w-4 h-4" />
                {item.viewCount} views
              </span>
              <span className="flex items-center gap-1" data-testid="stat-sales">
                <ShoppingCart className="w-4 h-4" />
                {item.purchaseCount} sales
              </span>
            </div>

            <Tabs defaultValue="description">
              <TabsList>
                <TabsTrigger value="description" data-testid="tab-description">Description</TabsTrigger>
                <TabsTrigger value="reviews" data-testid="tab-reviews">Reviews ({item.reviewCount})</TabsTrigger>
                {currentVersion && (
                  <TabsTrigger value="changelog" data-testid="tab-changelog">Changelog</TabsTrigger>
                )}
              </TabsList>

              <TabsContent value="description" className="mt-4">
                <Card>
                  <CardContent className="pt-6">
                    {item.description ? (
                      <div className="prose dark:prose-invert max-w-none">
                        <p className="whitespace-pre-wrap">{item.description}</p>
                      </div>
                    ) : (
                      <p className="text-gray-500">{item.summary}</p>
                    )}

                    {item.previewContent && (
                      <div className="mt-6 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                        <h4 className="font-medium mb-2">Preview</h4>
                        <pre className="text-sm whitespace-pre-wrap text-gray-600 dark:text-gray-400">
                          {item.previewContent}
                        </pre>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-4 space-y-4">
                {hasAccess && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Write a Review</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Rating:</span>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setReviewRating(star)}
                            className="focus:outline-none"
                            data-testid={`star-${star}`}
                          >
                            <Star
                              className={`w-6 h-6 ${star <= reviewRating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                            />
                          </button>
                        ))}
                      </div>
                      <Textarea
                        placeholder="Share your experience with this item..."
                        value={reviewBody}
                        onChange={(e) => setReviewBody(e.target.value)}
                        rows={3}
                        data-testid="input-review"
                      />
                      <Button
                        onClick={() => reviewMutation.mutate()}
                        disabled={reviewMutation.isPending}
                        data-testid="button-submit-review"
                      >
                        {reviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
                      </Button>
                    </CardContent>
                  </Card>
                )}

                {reviews.length > 0 ? (
                  reviews.map((review) => (
                    <Card key={review.id}>
                      <CardContent className="pt-6">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-8 h-8">
                              <AvatarFallback>
                                <User className="w-4 h-4" />
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{review.userName || 'Anonymous'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                              />
                            ))}
                          </div>
                        </div>
                        {review.title && <p className="font-medium mb-1">{review.title}</p>}
                        {review.body && <p className="text-gray-600 dark:text-gray-400">{review.body}</p>}
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="py-8 text-center">
                      <p className="text-gray-500">No reviews yet. Be the first to review!</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {currentVersion && (
                <TabsContent value="changelog" className="mt-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2 mb-4">
                        <Badge>v{currentVersion.versionNumber}</Badge>
                        <span className="text-sm text-gray-500">
                          {new Date(currentVersion.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {currentVersion.changelog ? (
                        <p className="whitespace-pre-wrap">{currentVersion.changelog}</p>
                      ) : (
                        <p className="text-gray-500">No changelog available.</p>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
              )}
            </Tabs>
          </div>

          <div className="space-y-6">
            <Card className="sticky top-4">
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <p className="text-3xl font-bold text-primary mb-1">{price}</p>
                  <p className="text-sm text-gray-500">
                    {item.accessModel === 'one_time' && 'One-time purchase'}
                    {item.accessModel === 'subscription' && 'Monthly subscription'}
                    {item.accessModel === 'credit' && 'Pay with AI credits'}
                    {item.accessModel === 'free_preview' && 'Free access'}
                  </p>
                </div>

                {hasAccess ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center gap-2 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <Check className="w-5 h-5 text-green-600" />
                      <span className="text-green-700 dark:text-green-300 font-medium">
                        You own this item
                      </span>
                    </div>
                    <Button className="w-full" data-testid="button-use-item">
                      Use This Item
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {eligibility && !eligibility.eligible && (
                      <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
                        <span className="text-sm text-amber-700 dark:text-amber-300">
                          {eligibility.reason}
                        </span>
                      </div>
                    )}
                    <Button
                      className="w-full"
                      size="lg"
                      disabled={!MARKETPLACE_PURCHASING_ENABLED || (eligibility && !eligibility.eligible)}
                      onClick={() => setPurchaseDialogOpen(true)}
                      data-testid="button-purchase"
                    >
                      <ShoppingCart className="w-4 h-4 mr-2" />
                      Purchasing — Coming soon
                    </Button>
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => favoriteMutation.mutate()}
                    data-testid="button-favorite"
                  >
                    <Heart className={`w-4 h-4 mr-2 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                    {isFavorited ? 'Saved' : 'Save'}
                  </Button>
                  <Button variant="outline" className="flex-1" data-testid="button-share">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </CardContent>
            </Card>

            {creator && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">About the Creator</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-4">
                    <Avatar>
                      <AvatarFallback>
                        {creator.displayName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium flex items-center gap-1">
                        {creator.displayName}
                        {creator.isVerified && (
                          <Badge variant="secondary" className="text-xs">Verified</Badge>
                        )}
                      </p>
                      <p className="text-sm text-gray-500">
                        {creator.followerCount} followers · {creator.totalSales} sales
                      </p>
                    </div>
                  </div>
                  {creator.bio && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{creator.bio}</p>
                  )}
                  <div className="flex gap-2">
                    <Link href={`/marketplace/creator/${creator.id}`} className="flex-1">
                      <Button variant="outline" className="w-full" data-testid="button-view-creator">
                        View Profile
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => followMutation.mutate()}
                      data-testid="button-follow"
                    >
                      Follow
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent className="pt-6">
                <h4 className="font-medium mb-3">Item Details</h4>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Type</dt>
                    <dd className="font-medium">{typeConfig.label}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-gray-500">Added</dt>
                    <dd className="font-medium">{new Date(item.createdAt).toLocaleDateString()}</dd>
                  </div>
                  {currentVersion && (
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Version</dt>
                      <dd className="font-medium">v{currentVersion.versionNumber}</dd>
                    </div>
                  )}
                  {item.tierAccess && item.tierAccess.length > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Access</dt>
                      <dd className="font-medium">{item.tierAccess.join(', ')}</dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={purchaseDialogOpen} onOpenChange={(open) => {
        setPurchaseDialogOpen(open);
        if (!open) setPaymentClientSecret(null);
      }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {paymentClientSecret ? 'Complete Payment' : 'Confirm Purchase'}
            </DialogTitle>
            <DialogDescription>
              {paymentClientSecret 
                ? `Enter your payment details to complete the $${paymentAmount.toFixed(2)} purchase.`
                : `You are about to purchase "${item.title}" for ${price}.`
              }
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="flex items-center gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <TypeIcon className="w-10 h-10 text-primary" />
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-sm text-gray-500">{typeConfig.label}</p>
              </div>
            </div>
            
            {paymentClientSecret && (
              <div className="mt-4">
                <Elements 
                  stripe={stripePromise} 
                  options={{ clientSecret: paymentClientSecret, appearance: { theme: 'stripe' } }}
                >
                  <StripePaymentForm 
                    onSuccess={(paymentIntentId) => confirmPaymentMutation.mutate(paymentIntentId)}
                    isPending={confirmPaymentMutation.isPending}
                  />
                </Elements>
              </div>
            )}
          </div>
          
          {!paymentClientSecret && (
            <DialogFooter>
              <Button variant="outline" onClick={() => setPurchaseDialogOpen(false)} data-testid="button-cancel-purchase">
                Cancel
              </Button>
              <Button
                onClick={() => purchaseMutation.mutate()}
                disabled={purchaseMutation.isPending}
                data-testid="button-confirm-purchase"
              >
                {purchaseMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Confirm Purchase'
                )}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ItemDetailSkeleton() {
  return (
    <div className="container mx-auto py-8 px-4" data-testid="item-detail-loading">
      <Skeleton className="h-8 w-32 mb-4" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="aspect-video rounded-xl" />
          <div>
            <Skeleton className="h-6 w-24 mb-2" />
            <Skeleton className="h-10 w-3/4 mb-2" />
            <Skeleton className="h-5 w-full" />
          </div>
          <div className="flex gap-6">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-5 w-24" />
          </div>
        </div>
        <div>
          <Card>
            <CardContent className="pt-6 space-y-4">
              <Skeleton className="h-10 w-24 mx-auto" />
              <Skeleton className="h-12 w-full" />
              <div className="flex gap-2">
                <Skeleton className="h-10 flex-1" />
                <Skeleton className="h-10 flex-1" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

interface StripePaymentFormProps {
  onSuccess: (paymentIntentId: string) => void;
  isPending: boolean;
}

function StripePaymentForm({ onSuccess, isPending }: StripePaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setErrorMessage(null);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
    });

    if (error) {
      setErrorMessage(error.message || 'Payment failed');
      toast({ title: 'Payment failed', description: error.message, variant: 'destructive' });
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      onSuccess(paymentIntent.id);
    } else {
      setErrorMessage('Payment status unknown. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" data-testid="stripe-payment-form">
      <PaymentElement />
      {errorMessage && (
        <div className="text-red-500 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          {errorMessage}
        </div>
      )}
      <Button 
        type="submit" 
        className="w-full" 
        disabled={!stripe || isProcessing || isPending}
        data-testid="button-submit-payment"
      >
        {isProcessing || isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Processing Payment...
          </>
        ) : (
          <>
            <CreditCard className="w-4 h-4 mr-2" />
            Pay Now
          </>
        )}
      </Button>
    </form>
  );
}
