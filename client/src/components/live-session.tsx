// client/src/components/live-session.tsx
import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Users, MessageCircle, BookOpen, Clock, Send } from "lucide-react";

interface LiveSessionProps {
  sessionId: string;
  bookId?: number;
  isAuthor?: boolean;
}

interface LiveSessionData {
  id: string;
  title: string;
  description?: string;
  scheduledAt?: string;
  status?: "scheduled" | "live" | "ended";
}

interface Question {
  id: number;
  userId: string;
  question: string;
  context?: string;
  response?: string;
  isAnswered: boolean;
  priority: string;
  createdAt: string;
  user?: {
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
  };
}

interface SessionParticipant {
  userId: string;
  userName: string;
  role: string;
  joinedAt: string;
}

export function LiveSession({ sessionId, bookId, isAuthor = false }: LiveSessionProps) {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [participants, setParticipants] = useState<SessionParticipant[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [newResponse, setNewResponse] = useState("");
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch session details (typed)
  const { data: session } = useQuery<LiveSessionData>({
    queryKey: ["/api/collaboration/sessions", sessionId],
    enabled: !!sessionId,
  });

  // Fetch existing questions (typed)
  const { data: existingQuestions } = useQuery<Question[]>({
    queryKey: ["/api/reader-questions", bookId],
    enabled: !!bookId,
  });

  // Hydrate local list from fetched questions
  useEffect(() => {
    if (existingQuestions && existingQuestions.length) {
      setQuestions(existingQuestions);
    }
  }, [existingQuestions]);

  // --- declare before useEffect to avoid "used before declaration" ---
  const handleWebSocketMessage = useCallback((message: any) => {
    switch (message.type) {
      case "session_participants":
        setParticipants(message.participants as SessionParticipant[]);
        break;
      case "new_question":
        setQuestions((prev) => [message.question as Question, ...prev]);
        break;
      case "question_answered":
        setQuestions((prev) =>
          prev.map((q) =>
            q.id === message.questionId
              ? { ...q, response: message.response, isAnswered: true }
              : q
          )
        );
        break;
      case "typing_indicator":
        // Handle typing indicators if desired
        break;
      default:
        console.log("Unknown message type:", message.type);
    }
  }, []);
  // -------------------------------------------------------------------

  // WebSocket connection
  useEffect(() => {
    if (!sessionId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      setIsConnected(true);
      socket.send(
        JSON.stringify({
          type: "join_session",
          sessionId,
          bookId,
        })
      );
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      handleWebSocketMessage(message);
    };

    socket.onclose = () => {
      setIsConnected(false);
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
      toast({
        title: "Connection Error",
        description: "Failed to connect to live session",
        variant: "destructive",
      });
    };

    setWs(socket);

    return () => {
      socket.close();
    };
  }, [sessionId, bookId, toast, handleWebSocketMessage]);

  // Submit question mutation
  const submitQuestionMutation = useMutation({
    mutationFn: async (questionData: {
      question: string;
      context?: string;
      priority?: string;
    }) => {
      return apiRequest("POST", "/api/reader-questions", {
        ...questionData,
        bookId,
        sessionId,
      });
    },
    onSuccess: () => {
      setNewQuestion("");
      toast({
        title: "Question Submitted",
        description: "Your question has been sent to the author",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reader-questions", bookId] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit question",
        variant: "destructive",
      });
    },
  });

  // Answer question mutation
  const answerQuestionMutation = useMutation({
    mutationFn: async ({
      questionId,
      response,
    }: {
      questionId: number;
      response: string;
    }) => {
      return apiRequest("PUT", `/api/reader-questions/${questionId}`, {
        response,
        isAnswered: true,
      });
    },
    onSuccess: () => {
      setNewResponse("");
      setSelectedQuestion(null);
      toast({
        title: "Response Sent",
        description: "Your response has been sent to the reader",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reader-questions", bookId] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send response",
        variant: "destructive",
      });
    },
  });

  const handleSubmitQuestion = () => {
    if (!newQuestion.trim()) return;
    submitQuestionMutation.mutate({
      question: newQuestion,
      priority: "normal",
    });
  };

  const handleAnswerQuestion = (question: Question) => {
    if (!newResponse.trim()) return;
    answerQuestionMutation.mutate({
      questionId: question.id,
      response: newResponse,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Session Info */}
      <div className="lg:col-span-3">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                {session?.title || "Live Session"}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={isConnected ? "default" : "destructive"}>
                  {isConnected ? "Connected" : "Disconnected"}
                </Badge>
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  {participants.length} participants
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Participants */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Participants
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[200px]">
            <div className="space-y-2">
              {participants.map((participant) => (
                <div key={participant.userId} className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      {participant.userName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium">{participant.userName}</p>
                    <p className="text-xs text-muted-foreground">{participant.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Questions & Answers */}
      <div className="lg:col-span-2">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Live Q&A
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Submit new question (for readers) */}
            {!isAuthor && (
              <div className="space-y-2">
                <Textarea
                  placeholder="Ask the author a question..."
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  rows={3}
                />
                <Button
                  onClick={handleSubmitQuestion}
                  disabled={!newQuestion.trim() || submitQuestionMutation.isPending}
                  className="w-full"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Submit Question
                </Button>
              </div>
            )}

            {/* Questions list */}
            <ScrollArea className="h-[400px]">
              <div className="space-y-4">
                {questions.map((question) => (
                  <Card key={question.id} className="border-l-4 border-l-blue-500">
                    <CardContent className="pt-4">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between">
                          <p className="font-medium">{question.question}</p>
                          <Badge variant={question.isAnswered ? "default" : "secondary"}>
                            {question.isAnswered ? "Answered" : "Pending"}
                          </Badge>
                        </div>

                        {question.context && (
                          <p className="text-sm text-muted-foreground italic">
                            Context: {question.context}
                          </p>
                        )}

                        {question.response && (
                          <div className="bg-muted p-3 rounded-md">
                            <p className="text-sm font-medium text-muted-foreground mb-1">
                              Author&apos;s Response:
                            </p>
                            <p className="text-sm">{question.response}</p>
                          </div>
                        )}

                        {/* Answer form (for authors) */}
                        {isAuthor && !question.isAnswered && (
                          <div className="space-y-2 pt-2 border-t">
                            {selectedQuestion?.id === question.id ? (
                              <div className="space-y-2">
                                <Textarea
                                  placeholder="Type your response..."
                                  value={newResponse}
                                  onChange={(e) => setNewResponse(e.target.value)}
                                  rows={2}
                                />
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => handleAnswerQuestion(question)}
                                    disabled={!newResponse.trim() || answerQuestionMutation.isPending}
                                  >
                                    Send Response
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedQuestion(null);
                                      setNewResponse("");
                                    }}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedQuestion(question)}
                              >
                                Respond
                              </Button>
                            )}
                          </div>
                        )}

                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {new Date(question.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
