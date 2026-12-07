import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Service from "./models/Service.js";

dotenv.config();

// [Service name, platform, description, fixed fee]
const serviceData = [
    // INSTAGRAM — 15
    ["Instagram Profile Audit", "instagram", "Review of profile structure, branding and improvement opportunities.", 149],
    ["Instagram Bio Optimization", "instagram", "Professional bio improvement and profile positioning.", 129],
    ["Instagram Content Strategy", "instagram", "Customized content strategy for an Instagram account.", 199],
    ["Instagram Hashtag Research", "instagram", "Relevant hashtag research for the selected niche.", 119],
    ["Instagram Competitor Analysis", "instagram", "Review of competitor content and positioning.", 179],
    ["Instagram 30-Day Content Calendar", "instagram", "A planned 30-day content calendar.", 199],
    ["Instagram Reels Strategy", "instagram", "Reels content ideas and publishing strategy.", 179],
    ["Instagram Stories Strategy", "instagram", "Story content ideas and engagement planning.", 149],
    ["Instagram Highlights Planning", "instagram", "Highlight categories and profile organization plan.", 119],
    ["Instagram Engagement Audit", "instagram", "Review of genuine audience interaction and engagement patterns.", 179],
    ["Instagram Branding Review", "instagram", "Review of visual consistency and account branding.", 149],
    ["Instagram Content Gap Analysis", "instagram", "Identify content gaps and improvement opportunities.", 169],
    ["Instagram Caption Pack", "instagram", "A pack of custom captions for planned posts.", 149],
    ["Instagram Account Launch Plan", "instagram", "Starter plan for launching or repositioning an account.", 199],
    ["Instagram Monthly Analytics Report", "instagram", "Summary of available account performance metrics.", 199],

    // YOUTUBE — 15
    ["YouTube Channel Audit", "youtube", "Review of channel setup, branding and content.", 179],
    ["YouTube SEO Audit", "youtube", "Review of channel and video SEO opportunities.", 199],
    ["YouTube About Section Optimization", "youtube", "Improve channel description and positioning.", 129],
    ["YouTube Title Research", "youtube", "Search-friendly title ideas for upcoming videos.", 149],
    ["YouTube Description Templates", "youtube", "Custom video description templates.", 129],
    ["YouTube Thumbnail Audit", "youtube", "Review of thumbnail clarity and visual consistency.", 149],
    ["YouTube Content Strategy", "youtube", "Customized channel content strategy.", 199],
    ["YouTube Shorts Strategy", "youtube", "Short-form video ideas and publishing plan.", 179],
    ["YouTube Long-Form Video Strategy", "youtube", "Planning framework for long-form videos.", 179],
    ["YouTube 30-Day Content Calendar", "youtube", "A planned 30-day video calendar.", 199],
    ["YouTube Competitor Analysis", "youtube", "Review of competing channels in the selected niche.", 179],
    ["YouTube Keyword Research", "youtube", "Relevant keyword research for video topics.", 169],
    ["YouTube Audience Retention Review", "youtube", "Review of available audience retention analytics.", 179],
    ["YouTube Analytics Report", "youtube", "Summary of available channel performance metrics.", 199],
    ["YouTube Monetization Readiness Review", "youtube", "Review of channel readiness against monetization requirements.", 199],

    // FACEBOOK — 15
    ["Facebook Page Audit", "facebook", "Review of page setup, branding and content.", 149],
    ["Facebook Page Optimization", "facebook", "Improve page information and presentation.", 149],
    ["Facebook Bio and Description Writing", "facebook", "Custom page introduction and description.", 119],
    ["Facebook Content Strategy", "facebook", "Customized Facebook content strategy.", 179],
    ["Facebook Hashtag Research", "facebook", "Relevant hashtag research for the page niche.", 119],
    ["Facebook Competitor Analysis", "facebook", "Review of competing pages and their content.", 169],
    ["Facebook 30-Day Content Calendar", "facebook", "A planned 30-day content calendar.", 199],
    ["Facebook Reels Strategy", "facebook", "Reels ideas and publishing recommendations.", 169],
    ["Facebook Group Strategy", "facebook", "Planning for legitimate community development.", 179],
    ["Facebook Engagement Audit", "facebook", "Review of genuine audience interaction patterns.", 169],
    ["Facebook Branding Review", "facebook", "Review of page visuals and brand consistency.", 149],
    ["Facebook Post Caption Pack", "facebook", "Custom captions for planned page posts.", 149],
    ["Facebook Audience Insights Report", "facebook", "Review of available audience insights.", 179],
    ["Facebook Page Launch Plan", "facebook", "Starter plan for a new Facebook page.", 179],
    ["Facebook Monthly Analytics Report", "facebook", "Summary of available page performance metrics.", 199],

    // TELEGRAM — 10
    ["Telegram Channel Audit", "telegram", "Review of channel setup and content organization.", 149],
    ["Telegram Channel Description", "telegram", "Professional channel description writing.", 119],
    ["Telegram Channel Branding Review", "telegram", "Review of channel identity and presentation.", 149],
    ["Telegram Content Strategy", "telegram", "Customized channel content strategy.", 179],
    ["Telegram 30-Day Content Calendar", "telegram", "A planned 30-day channel content calendar.", 179],
    ["Telegram Competitor Analysis", "telegram", "Review of similar public channels and their content.", 169],
    ["Telegram Post Caption Pack", "telegram", "Custom captions for planned channel posts.", 129],
    ["Telegram Community Guidelines", "telegram", "Draft community rules and moderation guidelines.", 149],
    ["Telegram Channel Launch Plan", "telegram", "Starter plan for launching a channel.", 179],
    ["Telegram Performance Review", "telegram", "Review of available channel performance data.", 169],

    // X / TWITTER — 10
    ["X Profile Audit", "twitter", "Review of profile setup, branding and positioning.", 149],
    ["X Bio Optimization", "twitter", "Professional bio writing and profile positioning.", 119],
    ["X Content Strategy", "twitter", "Customized posting and content strategy.", 179],
    ["X Hashtag Research", "twitter", "Relevant hashtag research for the selected niche.", 119],
    ["X Competitor Analysis", "twitter", "Review of competitor profiles and content.", 169],
    ["X 30-Day Content Calendar", "twitter", "A planned 30-day posting calendar.", 179],
    ["X Post Writing Pack", "twitter", "Custom post drafts for the selected niche.", 149],
    ["X Branding Review", "twitter", "Review of profile visuals and brand consistency.", 149],
    ["X Audience Insights Report", "twitter", "Review of available audience insights.", 169],
    ["X Monthly Analytics Report", "twitter", "Summary of available account performance metrics.", 199],

    // MULTI-PLATFORM — 15
    ["Multi-Platform Social Media Audit", "other", "Audit of social profiles across selected platforms.", 199],
    ["Social Media Brand Strategy", "other", "Brand positioning strategy for social platforms.", 199],
    ["Social Media Content Strategy", "other", "Cross-platform content planning.", 199],
    ["Social Media Competitor Analysis", "other", "Competitor review across selected platforms.", 199],
    ["Social Media Hashtag Research", "other", "Hashtag research for selected platforms and niches.", 149],
    ["Social Media 30-Day Calendar", "other", "Cross-platform 30-day content calendar.", 199],
    ["Social Media Profile Optimization Plan", "other", "Improvement plan for selected social profiles.", 179],
    ["Social Media Caption Pack", "other", "Custom captions for multiple social platforms.", 179],
    ["Social Media Growth Roadmap", "other", "Realistic organic growth action plan.", 199],
    ["Social Media Posting Schedule", "other", "Recommended posting schedule for selected platforms.", 149],
    ["Social Media Content Gap Report", "other", "Identify content gaps across selected profiles.", 179],
    ["Social Media Monthly Report", "other", "Consolidated report using available account metrics.", 199],
    ["Social Media Profile Branding Plan", "other", "Consistent branding plan across social profiles.", 179],
    ["Social Media Campaign Planning", "other", "Planning document for a social media campaign.", 199],
    ["Social Media Consultation", "other", "One structured social media consultation session.", 199],

    // CREATIVE SERVICES — 15
    ["Social Media Post Design Brief", "other", "Custom design brief for social media posts.", 119],
    ["Instagram Post Design", "other", "One custom Instagram post graphic.", 149],
    ["Instagram Story Design", "other", "One custom Instagram story graphic.", 129],
    ["YouTube Thumbnail Design", "other", "One custom YouTube thumbnail.", 179],
    ["Facebook Post Design", "other", "One custom Facebook post graphic.", 149],
    ["Social Media Banner Design", "other", "One custom social media banner.", 179],
    ["Social Media Profile Picture Design", "other", "One custom profile picture design.", 149],
    ["Social Media Cover Design", "other", "One custom social media cover design.", 179],
    ["Reels Cover Design", "other", "One custom short-video cover design.", 129],
    ["Carousel Post Design", "other", "One custom carousel design set.", 199],
    ["Social Media Ad Creative Design", "other", "One custom advertising creative.", 199],
    ["Basic Brand Color Palette", "other", "A basic brand color palette and usage guide.", 149],
    ["Social Media Content Template", "other", "One reusable social media content template.", 179],
    ["Simple Promotional Graphic", "other", "One simple promotional graphic.", 149],
    ["Social Media Visual Audit", "other", "Review of visual consistency and design quality.", 149],

    // ADS AND REPORTING — 5
    ["Meta Ads Campaign Setup Consultation", "other", "Consultation and setup guidance for an authorized Meta ad campaign.", 199],
    ["Google Ads Campaign Setup Consultation", "other", "Consultation and setup guidance for a Google Ads campaign.", 199],
    ["Social Media Ads Strategy", "other", "Advertising strategy and campaign recommendations.", 199],
    ["Social Media Campaign Performance Report", "other", "Report based on available campaign data.", 199],
    ["Social Media Monthly Strategy Review", "other", "Monthly review and recommended next steps.", 199],
];

async function seedServices() {
    try {
        await connectDB();

        if (serviceData.length !== 100) {
            throw new Error(`Expected 100 services, found ${serviceData.length}`);
        }

        const operations = serviceData.map(
            ([name, platform, description, pricePerUnit]) => ({
                updateOne: {
                    filter: { name, platform },
                    update: {
                        $setOnInsert: {
                            name,
                            platform,
                            description,
                            pricingType: "fixed",
                            pricePerUnit,
                            minQuantity: 1,
                            maxQuantity: 1,
                            fulfillmentMethod: "manual",
                            isActive: false,
                        },
                    },
                    upsert: true,
                },
            })
        );

        const result = await Service.bulkWrite(operations);

        console.log("Service seeding completed.");
        console.log("Catalog entries:", serviceData.length);
        console.log("New services inserted:", result.upsertedCount);
        console.log("Existing services matched:", result.matchedCount);
        console.log("All newly added services are inactive.");
    } catch (error) {
        console.error("Service seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedServices();