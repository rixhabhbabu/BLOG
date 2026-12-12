const renderLegalPage = (view, title, metaDescription, summary) => (req, res) => {
    res.render(view, {
        title,
        metaDescription,
        summary,
        lastUpdated: '[TODO: add the date these policies are approved and published]'
    })
}

export const renderTerms = renderLegalPage(
    'legal/terms.ejs',
    'Terms & Conditions',
    'Read the terms that apply when you create an account, publish blogs or comments, and use this blog website.',
    'These terms explain the basic rules for using this blog website, including account responsibilities, publishing content, and participating in the community.'
)

export const renderPrivacyPolicy = renderLegalPage(
    'legal/privacy-policy.ejs',
    'Privacy Policy',
    'Learn what information this blog website processes, how its account and publishing features work, and which service providers support them.',
    'This policy describes information handled by the website’s current account, blog, comment, session, email, and image-storage features.'
)

export const renderCommunityGuidelines = renderLegalPage(
    'legal/community-guidelines.ejs',
    'Community Guidelines',
    'Review practical standards for publishing blogs and comments and keeping this blog community respectful and safe.',
    'These practical guidelines apply to blogs, images, profile details, and comments shared through the website.'
)

export const renderDisclaimer = renderLegalPage(
    'legal/disclaimer.ejs',
    'Content Disclaimer',
    'Understand the limits of information published on this blog website and the distinction between authors’ views and the platform’s views.',
    'This disclaimer explains how to understand user-published posts and comments, external links, and other information on the website.'
)
