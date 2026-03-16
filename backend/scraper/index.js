const gplayLib = require('google-play-scraper');
const gplay = gplayLib.default || gplayLib;
const vader = require('vader-sentiment');

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error(JSON.stringify({ error: 'No arguments provided' }));
    process.exit(1);
  }

  try {
    const input = JSON.parse(args[0]);
    const { action, appId, term, num } = input;

    let result;

    if (action === 'search') {
      result = await gplay.search({ term: term, num: num || 50 });
    } else if (action === 'top') {
      result = await gplay.list({
        category: gplay.category.APPLICATION,
        collection: gplay.collection.TOP_FREE,
        num: num || 50
      });
    } else if (action === 'reviews') {
      const resp = await gplay.reviews({
        appId: appId,
        sort: gplay.sort.NEWEST,
        num: num || 100
      });
      // Add sentiment analysis
      result = resp.data.map(review => {
        const sentiment = vader.SentimentIntensityAnalyzer.polarity_scores(review.text);
        let classification = 'Neutral';
        if (sentiment.compound >= 0.05) classification = 'Positive';
        else if (sentiment.compound <= -0.05) classification = 'Negative';
        return {
          ...review,
          sentiment: sentiment,
          classification: classification
        };
      });
    } else if (action === 'appDetails') {
       result = await gplay.app({
           appId: appId
       });
    } else {
      throw new Error(`Unknown action: ${action}`);
    }

    console.log(JSON.stringify({ success: true, data: result }));
  } catch (error) {
    console.error(JSON.stringify({ success: false, error: error.message }));
    process.exit(1);
  }
}

main();
