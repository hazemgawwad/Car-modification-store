using Microsoft.ML;
using Microsoft.ML.Data;
using Microsoft.ML.Trainers;
using Ecommerce.Data;
using Ecommerce.Models;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Ecommerce.Repository.GenericService;

namespace Ecommerce.Repository
{
    public class RecommendationService
    {
        private static MLContext _mlContext = new MLContext();
        private static ITransformer _model;

        private readonly IGenericBasicDataRepo<UserInteraction, EcommerceDBContext> _repo;
        private readonly IGenericBasicDataRepo<Product, EcommerceDBContext> _productRepo;

        public RecommendationService(
            IGenericBasicDataRepo<UserInteraction, EcommerceDBContext> repo,
            IGenericBasicDataRepo<Product, EcommerceDBContext> productRepo)
        {
            _repo = repo;
            _productRepo = productRepo;
            TrainModel();
        }

        // Method to train the recommendation model using UserInteraction data
        public void TrainModel()
        {
            var interactions = _repo.GetAllAsync().Result;

            if (!interactions.Any()) return;

            // Create a list of interactions with weighted scores (based on interaction type)
            var weightedInteractions = interactions.Select(i => new InteractionData
            {
                UserId = i.UserId,
                ProductId = i.ProductId,
                InteractionWeight = i.InteractionTypeId == 1 ? 0.5f :  // View (modified from 1 to 0.5)
                                    i.InteractionTypeId == 2 ? 2 :    // Wishlist
                                    i.InteractionTypeId == 3 ? 3 : 0  // Purchase
            }).ToList();

            // Load the interaction data into ML.NET's IDataView format
            var data = _mlContext.Data.LoadFromEnumerable(weightedInteractions);

            // Define the pipeline to transform UserId and ProductId to keys and then apply matrix factorization
            var pipeline = _mlContext.Transforms.Conversion
                    .MapValueToKey(outputColumnName: "userIdEncoded", inputColumnName: nameof(InteractionData.UserId))
                .Append(_mlContext.Transforms.Conversion
                    .MapValueToKey(outputColumnName: "productIdEncoded", inputColumnName: nameof(InteractionData.ProductId)))
                .Append(_mlContext.Recommendation().Trainers.MatrixFactorization(
                    new MatrixFactorizationTrainer.Options
                    {
                        MatrixColumnIndexColumnName = "userIdEncoded",  // Encoded UserId
                        MatrixRowIndexColumnName = "productIdEncoded",  // Encoded ProductId
                        LabelColumnName = nameof(InteractionData.InteractionWeight), // The weight of the interaction
                        NumberOfIterations = 10,
                        ApproximationRank = 100
                    }));

            // Train the model using the pipeline
            _model = pipeline.Fit(data);
        }

        // Method to get recommended products for a given user
        public async Task<List<int>> GetRecommendedProducts(string userId, int topN = 8)
        {
            // If the model is null, return an empty list of recommendations
            if (_model == null)
                return new List<int>();

            // Get ALL user interactions to filter out products they've already interacted with
            var userInteractions = await _repo.GetAllAsync();
            var userInteractedProductIds = userInteractions
                .Where(i => i.UserId == userId)
                .Select(i => i.ProductId)
                .ToHashSet(); // Products user has viewed, wishlisted, or purchased

            // Fetch all products from the product repository
            var allProducts = await _productRepo.GetAllAsync();
            var availableProducts = allProducts.Where(p => !userInteractedProductIds.Contains(p.Id)).ToList();

            // If no products available (user interacted with everything), return empty list
            if (!availableProducts.Any())
                return new List<int>();

            // Create a prediction engine to make predictions based on the trained model
            var predictionEngine = _mlContext.Model.CreatePredictionEngine<PredictionInput, RecommendationPrediction>(_model);

            // Generate predictions ONLY for products the user has NOT interacted with
            var modelRecommendations = availableProducts
                .Select(p =>
                {
                    var input = new PredictionInput
                    {
                        UserId = userId,
                        ProductId = p.Id
                    };
                    var score = predictionEngine.Predict(input).Score;
                    return new { ProductId = p.Id, Score = score };
                })
                .Where(r => r.Score > 0) // Only include products with positive prediction scores
                .OrderByDescending(r => r.Score)
                .Take(topN)
                .ToList();

            var recommendations = new List<int>();

            // Add the model-based recommendations first
            recommendations.AddRange(modelRecommendations.Select(r => r.ProductId));

            // If we need more products to reach topN, fill with popular products (backfill)
            if (recommendations.Count < topN)
            {
                // Get products that are popular (most interacted with) but not yet recommended
                var popularProducts = userInteractions
                    .Where(i => !userInteractedProductIds.Contains(i.ProductId) &&
                               !recommendations.Contains(i.ProductId))
                    .GroupBy(i => i.ProductId)
                    .OrderByDescending(g => g.Count()) // Most popular first
                    .ThenByDescending(g => g.Sum(x => x.InteractionTypeId == 1 ? 0.5 :
                                                     x.InteractionTypeId == 2 ? 2 :
                                                     x.InteractionTypeId == 3 ? 3 : 0)) // Then by weighted popularity
                    .Select(g => g.Key)
                    .Take(topN - recommendations.Count)
                    .ToList();

                recommendations.AddRange(popularProducts);

                // If still not enough, add random available products to ensure we always return topN
                if (recommendations.Count < topN)
                {
                    var remainingProducts = availableProducts
                        .Where(p => !recommendations.Contains(p.Id))
                        .OrderBy(p => Guid.NewGuid()) // Random order
                        .Take(topN - recommendations.Count)
                        .Select(p => p.Id);

                    recommendations.AddRange(remainingProducts);
                }
            }

            return recommendations.Take(topN).ToList();
        }

        // Class to represent the interaction data for training
        private class InteractionData
        {
            public string UserId { get; set; }
            public int ProductId { get; set; }
            public float InteractionWeight { get; set; }
        }

        // Class to represent the input for predictions
        private class PredictionInput
        {
            public string UserId { get; set; }
            public int ProductId { get; set; }
        }

        // Class to represent the prediction output (score for recommendation)
        private class RecommendationPrediction
        {
            public float Score { get; set; }
        }
    }
}