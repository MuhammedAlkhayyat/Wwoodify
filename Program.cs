using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=wwoodify.db"));

var app = builder.Build();

// Ensure database is created
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

// Serve static files from wwwroot
app.UseDefaultFiles();
app.UseStaticFiles();

// Fixed target launch date (e.g., August 11, 2026 at 16:21:43 UTC)
// This is static and won't reset on refresh.
var launchTargetDate = new DateTime(2026, 8, 11, 16, 21, 43, DateTimeKind.Utc);

// API Endpoints
app.MapGet("/api/time", () => Results.Ok(new { launchDate = launchTargetDate.ToString("o") }));

app.MapPost("/api/vendor", async (VendorSubmission submission, AppDbContext db) =>
{
    try
    {
        if (string.IsNullOrWhiteSpace(submission.StoreName) ||
            string.IsNullOrWhiteSpace(submission.Phone) ||
            string.IsNullOrWhiteSpace(submission.Email))
        {
            return Results.BadRequest("All fields are required.");
        }

        submission.SubmittedAt = DateTime.UtcNow;

        db.VendorSubmissions.Add(submission);
        await db.SaveChangesAsync();

        return Results.Ok(new { message = "Successfully registered vendor." });
    }
    catch (Exception ex)
    {
        return Results.Problem(
            detail: ex.ToString(),
            statusCode: 500);
    }
});
app.MapPost("/api/newsletter", async (NewsletterSubscription subscription, AppDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(subscription.Email))
    {
        return Results.BadRequest("Email is required.");
    }

    // Check if already subscribed
    var exists = await db.NewsletterSubscriptions.AnyAsync(s => s.Email.ToLower() == subscription.Email.ToLower());
    if (exists)
    {
        return Results.Ok(new { message = "Already subscribed." });
    }

    subscription.SubmittedAt = DateTime.UtcNow;
    db.NewsletterSubscriptions.Add(subscription);
    await db.SaveChangesAsync();

    return Results.Ok(new { message = "Successfully subscribed to newsletter." });
});

app.Run();

// Database Context and Models
public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<VendorSubmission> VendorSubmissions => Set<VendorSubmission>();
    public DbSet<NewsletterSubscription> NewsletterSubscriptions => Set<NewsletterSubscription>();
}

public class VendorSubmission
{
    public int Id { get; set; }
    public string StoreName { get; set; } = string.Empty;
    public string ProductType { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
}

public class NewsletterSubscription
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public DateTime SubmittedAt { get; set; }
}
