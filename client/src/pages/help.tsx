import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Search, HelpCircle, ChevronDown, BookOpen, Users, MessageSquare, CreditCard } from "lucide-react";

const faqData = [
  {
    category: "Getting Started",
    icon: BookOpen,
    questions: [
      {
        question: "How do I create an account?",
        answer: "Click the 'Sign Up' button on the homepage and choose your role (Reader, Author, or Publisher). You can also sign in with Google for faster registration."
      },
      {
        question: "What's the difference between Reader, Author, and Publisher accounts?",
        answer: "Readers can discover and read books, engage with authors, and join communities. Authors can upload content, manage their books, and connect with readers. Publishers can manage multiple authors and oversee book submissions."
      },
      {
        question: "How do I verify a book's authenticity?",
        answer: "Go to the 'Verify Books' section, enter the book's ISBN or search by title and author. Our blockchain-powered system will confirm the book's authenticity and ownership."
      }
    ]
  },
  {
    category: "For Authors",
    icon: Users,
    questions: [
      {
        question: "How do I claim ownership of my books?",
        answer: "Use the 'Claim Your Books' feature in your Author Dashboard. You'll need to provide proof of authorship, such as publication documents or copyright certificates."
      },
      {
        question: "What file formats can I upload for chapters?",
        answer: "We support DOCX, Markdown (.md), and plain text (.txt) files. The platform automatically converts these to our standard format for readers."
      },
      {
        question: "How do I schedule a live session with readers?",
        answer: "In your Author Dashboard, go to 'Live Sessions' and click 'Schedule New Session'. Choose your date, time, topic, and whether it's open to all readers or specific to a book."
      },
      {
        question: "How are royalties calculated and paid?",
        answer: "Royalties are calculated based on your subscription tier and reader engagement. Payments are processed monthly via Stripe to your connected bank account."
      }
    ]
  },
  {
    category: "For Readers",
    icon: MessageSquare,
    questions: [
      {
        question: "How do I message an author directly?",
        answer: "Visit the author's profile or any of their books and click the 'Message Author' button. Premium readers get priority response times."
      },
      {
        question: "Can I download books for offline reading?",
        answer: "Yes, Premium readers can download books in PDF format for offline reading. The downloads are available in your library."
      },
      {
        question: "How do I join book discussions?",
        answer: "Navigate to any book page and scroll to the 'Community' section. You can join ongoing discussions or start new topics about the book."
      }
    ]
  },
  {
    category: "Billing & Subscriptions",
    icon: CreditCard,
    questions: [
      {
        question: "How do I upgrade my subscription?",
        answer: "Go to Settings > Subscription and select your desired plan. Changes take effect immediately, and you'll be prorated for any remaining time."
      },
      {
        question: "Can I cancel my subscription anytime?",
        answer: "Yes, you can cancel anytime from your Settings. Your subscription remains active until the end of your current billing period."
      },
      {
        question: "What payment methods do you accept?",
        answer: "We accept all major credit cards, debit cards, and digital wallets through our secure Stripe payment processor."
      }
    ]
  }
];

export default function Help() {
  const [searchTerm, setSearchTerm] = useState("");
  const [openCategories, setOpenCategories] = useState<string[]>(["Getting Started"]);

  const toggleCategory = (category: string) => {
    setOpenCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const filteredFAQ = faqData.map(category => ({
    ...category,
    questions: category.questions.filter(
      q => q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
           q.answer.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.questions.length > 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-14">
      <div className="max-w-4xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <HelpCircle className="h-10 w-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Help Center & FAQ</h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Find answers to common questions and get help with using BookBridge
          </p>
        </div>

        {/* Search */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search for help topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="text-center">
              <BookOpen className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <CardTitle className="text-lg">Getting Started Guide</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                New to BookBridge? Learn the basics and get up and running quickly.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="text-center">
              <MessageSquare className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <CardTitle className="text-lg">Contact Support</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                Can't find what you're looking for? Get in touch with our support team.
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="text-center">
              <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <CardTitle className="text-lg">Community Forum</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                Connect with other users and share tips, tricks, and experiences.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Sections */}
        <div className="space-y-6">
          {filteredFAQ.map((category) => {
            const IconComponent = category.icon;
            return (
              <Card key={category.category}>
                <Collapsible 
                  open={openCategories.includes(category.category)}
                  onOpenChange={() => toggleCategory(category.category)}
                >
                  <CollapsibleTrigger asChild>
                    <CardHeader className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <IconComponent className="h-6 w-6 text-blue-600" />
                          <span>{category.category}</span>
                          <Badge variant="secondary">{category.questions.length}</Badge>
                        </div>
                        <ChevronDown className={`h-4 w-4 transition-transform ${
                          openCategories.includes(category.category) ? 'transform rotate-180' : ''
                        }`} />
                      </CardTitle>
                    </CardHeader>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      <div className="space-y-4">
                        {category.questions.map((faq, index) => (
                          <div key={index} className="border-l-2 border-blue-200 pl-4">
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                              {faq.question}
                            </h4>
                            <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                              {faq.answer}
                            </p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Collapsible>
              </Card>
            );
          })}
        </div>

        {/* No Results */}
        {searchTerm && filteredFAQ.length === 0 && (
          <Card>
            <CardContent className="text-center py-12">
              <HelpCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No results found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Try searching with different keywords or browse our categories above.
              </p>
              <Button onClick={() => setSearchTerm("")}>Clear Search</Button>
            </CardContent>
          </Card>
        )}

        {/* Still Need Help */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle className="text-center">Still Need Help?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <p className="text-gray-600 dark:text-gray-400">
                Can't find the answer you're looking for? Our support team is here to help.
              </p>
              <div className="space-x-4">
                <Button asChild>
                  <a href="/contact">Contact Support</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/community">Community Forum</a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}