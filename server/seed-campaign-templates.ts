import { db } from "./db";
import { campaignTemplates } from "../shared/schema";
import { eq } from "drizzle-orm";

const CAMPAIGN_TEMPLATES = [
  {
    templateKey: "book_launch_announcement",
    name: "Book Launch Announcement",
    description: "Announce your new book release to eager readers",
    category: "book_launch",
    subscriptionTier: "author",
    htmlContent: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f5f0; }
    .header { text-align: center; padding: 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 8px; }
    .content { background: white; padding: 30px; margin-top: 20px; border-radius: 8px; }
    .book-cover { max-width: 200px; margin: 20px auto; display: block; border-radius: 4px; box-shadow: 0 4px 15px rgba(0,0,0,0.2); }
    .cta-button { display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>📚 New Book Release!</h1>
  </div>
  <div class="content">
    <p>Dear {{first_name}},</p>
    <p>I'm thrilled to announce that my new book is finally here!</p>
    <img class="book-cover" src="{{book_cover_url}}" alt="Book Cover" />
    <h2 style="text-align: center;">{{book_title}}</h2>
    <p>{{book_description}}</p>
    <p style="text-align: center;">
      <a href="{{book_link}}" class="cta-button">Get Your Copy Now</a>
    </p>
  </div>
  <div class="footer">
    <p>Thank you for being a valued reader!</p>
    <p>Sent via BookBridge</p>
  </div>
</body>
</html>`,
    textContent: `Dear {{first_name}},

I'm thrilled to announce that my new book "{{book_title}}" is finally here!

{{book_description}}

Get your copy: {{book_link}}

Thank you for being a valued reader!`,
    variables: ["first_name", "book_title", "book_description", "book_cover_url", "book_link"]
  },
  {
    templateKey: "author_newsletter",
    name: "Author Newsletter",
    description: "Regular updates and news for your reader community",
    category: "newsletter",
    subscriptionTier: "author",
    htmlContent: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f4f4f4; }
    .header { background: #2c3e50; color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0; }
    .content { background: white; padding: 30px; }
    .section { margin-bottom: 25px; padding-bottom: 25px; border-bottom: 1px solid #eee; }
    .footer { background: #ecf0f1; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; font-size: 12px; color: #666; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Author Update</h1>
    <p>{{newsletter_date}}</p>
  </div>
  <div class="content">
    <p>Hello {{first_name}},</p>
    
    <div class="section">
      <h2>What's New</h2>
      <p>{{main_content}}</p>
    </div>
    
    <div class="section">
      <h2>Coming Up</h2>
      <p>{{upcoming_content}}</p>
    </div>
  </div>
  <div class="footer">
    <p>You're receiving this because you're subscribed to updates.</p>
    <p>Sent via BookBridge</p>
  </div>
</body>
</html>`,
    textContent: `Hello {{first_name}},

WHAT'S NEW
{{main_content}}

COMING UP
{{upcoming_content}}

---
Sent via BookBridge`,
    variables: ["first_name", "newsletter_date", "main_content", "upcoming_content"]
  },
  {
    templateKey: "promotion_sale",
    name: "Sale & Promotion",
    description: "Announce special offers, discounts, and limited-time deals",
    category: "promotion",
    subscriptionTier: "self_publisher",
    htmlContent: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; padding: 30px; text-align: center; border-radius: 8px; }
    .discount-badge { background: #f1c40f; color: #2c3e50; font-size: 48px; font-weight: bold; padding: 20px 40px; display: inline-block; border-radius: 50%; margin: 20px 0; }
    .content { background: white; padding: 30px; text-align: center; }
    .cta-button { display: inline-block; background: #e74c3c; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 18px; margin: 20px 0; }
    .timer { background: #2c3e50; color: white; padding: 15px; border-radius: 5px; font-size: 14px; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🔥 SPECIAL OFFER!</h1>
    <div class="discount-badge">{{discount_percent}}% OFF</div>
  </div>
  <div class="content">
    <h2>{{promotion_title}}</h2>
    <p>{{promotion_description}}</p>
    <a href="{{promotion_link}}" class="cta-button">Grab This Deal</a>
    <div class="timer">
      <strong>Hurry! Offer ends {{end_date}}</strong>
    </div>
  </div>
  <div class="footer">
    <p>Don't miss out on this limited-time offer!</p>
    <p>Sent via BookBridge</p>
  </div>
</body>
</html>`,
    textContent: `🔥 SPECIAL OFFER!

{{discount_percent}}% OFF - {{promotion_title}}

{{promotion_description}}

Grab this deal: {{promotion_link}}

Hurry! Offer ends {{end_date}}

---
Sent via BookBridge`,
    variables: ["discount_percent", "promotion_title", "promotion_description", "promotion_link", "end_date"]
  },
  {
    templateKey: "event_invitation",
    name: "Event Invitation",
    description: "Invite readers to virtual events, book signings, and readings",
    category: "event",
    subscriptionTier: "self_publisher",
    htmlContent: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f9f9f9; }
    .header { background: linear-gradient(135deg, #9b59b6 0%, #8e44ad 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
    .content { background: white; padding: 30px; }
    .event-details { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .event-detail { margin: 10px 0; }
    .event-detail strong { color: #9b59b6; }
    .cta-button { display: inline-block; background: #9b59b6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 25px; font-weight: bold; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🎉 You're Invited!</h1>
  </div>
  <div class="content">
    <p>Dear {{first_name}},</p>
    <p>I'd love for you to join me at an upcoming event!</p>
    
    <div class="event-details">
      <h2 style="margin-top: 0;">{{event_title}}</h2>
      <div class="event-detail"><strong>📅 Date:</strong> {{event_date}}</div>
      <div class="event-detail"><strong>⏰ Time:</strong> {{event_time}}</div>
      <div class="event-detail"><strong>📍 Location:</strong> {{event_location}}</div>
    </div>
    
    <p>{{event_description}}</p>
    
    <p style="text-align: center;">
      <a href="{{rsvp_link}}" class="cta-button">RSVP Now</a>
    </p>
  </div>
  <div class="footer">
    <p>Hope to see you there!</p>
    <p>Sent via BookBridge</p>
  </div>
</body>
</html>`,
    textContent: `Dear {{first_name}},

You're invited to: {{event_title}}

📅 Date: {{event_date}}
⏰ Time: {{event_time}}
📍 Location: {{event_location}}

{{event_description}}

RSVP here: {{rsvp_link}}

Hope to see you there!

---
Sent via BookBridge`,
    variables: ["first_name", "event_title", "event_date", "event_time", "event_location", "event_description", "rsvp_link"]
  },
  {
    templateKey: "chapter_alert",
    name: "New Chapter Alert",
    description: "Notify readers when you publish a new chapter",
    category: "chapter_alert",
    subscriptionTier: "author",
    htmlContent: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Georgia', serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #fdfbf7; }
    .header { background: #34495e; color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0; }
    .content { background: white; padding: 30px; border: 1px solid #eee; }
    .chapter-info { background: #f8f9fa; padding: 20px; border-left: 4px solid #3498db; margin: 20px 0; }
    .cta-button { display: inline-block; background: #3498db; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>📖 New Chapter Available!</h1>
  </div>
  <div class="content">
    <p>Hi {{first_name}},</p>
    <p>Great news! A new chapter is ready for you to read.</p>
    
    <div class="chapter-info">
      <h3 style="margin-top: 0;">{{book_title}}</h3>
      <p><strong>Chapter {{chapter_number}}:</strong> {{chapter_title}}</p>
      <p>{{chapter_preview}}</p>
    </div>
    
    <p style="text-align: center;">
      <a href="{{read_link}}" class="cta-button">Read Now →</a>
    </p>
  </div>
  <div class="footer">
    <p>Happy reading!</p>
    <p>Sent via BookBridge</p>
  </div>
</body>
</html>`,
    textContent: `Hi {{first_name}},

New chapter available!

{{book_title}}
Chapter {{chapter_number}}: {{chapter_title}}

{{chapter_preview}}

Read now: {{read_link}}

Happy reading!

---
Sent via BookBridge`,
    variables: ["first_name", "book_title", "chapter_number", "chapter_title", "chapter_preview", "read_link"]
  },
  {
    templateKey: "review_request",
    name: "Review Request",
    description: "Ask readers to leave a review for your book",
    category: "review_request",
    subscriptionTier: "self_publisher",
    htmlContent: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #f4f4f4; }
    .header { background: #27ae60; color: white; padding: 25px; text-align: center; border-radius: 8px 8px 0 0; }
    .stars { font-size: 40px; margin: 20px 0; }
    .content { background: white; padding: 30px; text-align: center; }
    .book-cover { max-width: 150px; margin: 15px auto; display: block; border-radius: 4px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .cta-button { display: inline-block; background: #27ae60; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 10px 5px; }
    .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Your Opinion Matters! ⭐</h1>
  </div>
  <div class="content">
    <p>Dear {{first_name}},</p>
    <p>Thank you for reading <strong>{{book_title}}</strong>!</p>
    <img class="book-cover" src="{{book_cover_url}}" alt="Book Cover" />
    <p>If you enjoyed it, would you mind leaving a quick review? It helps other readers discover the book and means the world to me.</p>
    <div class="stars">⭐⭐⭐⭐⭐</div>
    <a href="{{review_link}}" class="cta-button">Leave a Review</a>
  </div>
  <div class="footer">
    <p>Thank you for your support!</p>
    <p>Sent via BookBridge</p>
  </div>
</body>
</html>`,
    textContent: `Dear {{first_name}},

Thank you for reading "{{book_title}}"!

If you enjoyed it, would you mind leaving a quick review? It helps other readers discover the book and means the world to me.

Leave a review: {{review_link}}

Thank you for your support!

---
Sent via BookBridge`,
    variables: ["first_name", "book_title", "book_cover_url", "review_link"]
  }
];

export async function seedCampaignTemplates() {
  console.log("Seeding campaign templates...");
  
  for (const template of CAMPAIGN_TEMPLATES) {
    const existing = await db.select()
      .from(campaignTemplates)
      .where(eq(campaignTemplates.templateKey, template.templateKey))
      .limit(1);
    
    if (existing.length === 0) {
      await db.insert(campaignTemplates).values({
        templateKey: template.templateKey,
        name: template.name,
        description: template.description,
        category: template.category,
        subscriptionTier: template.subscriptionTier,
        htmlContent: template.htmlContent,
        textContent: template.textContent,
        variables: template.variables,
        isActive: true
      });
      console.log(`  ✓ Created template: ${template.name}`);
    } else {
      console.log(`  - Template exists: ${template.name}`);
    }
  }
  
  console.log("Campaign templates seeded successfully!");
}

seedCampaignTemplates()
  .then(() => {
    console.log("Seeding complete.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Failed to seed templates:", err);
    process.exit(1);
  });
