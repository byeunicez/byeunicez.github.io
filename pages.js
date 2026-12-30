const link = (id, label) => '<a data-go="'+id+'" href="/'+id+'/">'+label+'</a>';
const contacts = '<div class="contact"><a href="mailto:support@dearlumen.me">support@dearlumen.me</a><button type="button" id="copy">Copy email</button></div>';
const help = '<div class="inline">'+link('support','Support')+link('privacy','Privacy Policy')+'</div>';
const apps = '<div class="inline">'+link('apps','Explore the apps')+link('support','Get in touch')+'</div>';
export const pages = {
  about:['About','Dear Lumen',`
    <p>I’m a 3D artist in Sydney with a background in IT. Dear Lumen is my one-person studio.</p>
    <p>Sometimes a tiny thing in my day gets under my skin. Like walking back into the same shop for the one thing I missed. That’s usually how an app starts.</p>
    <p>Everything in this little machine grew out of my own daily routines. I hope you find something you like, too.</p>
    ${apps}`],
  apps:['Apps','Little apps for everyday life',`
    <a class="feature-link" data-go="list" href="/list/"><span class="mini"></span>My Little List!</a>
    <a class="feature-link" data-go="log" href="/log/"><span class="mini"></span>My Little Log!</a>`],
  list:['My Little List!','Shopping & Wishlist Organiser',`
    <p>Ever walked straight back into a shop for the one thing you forgot? Me too.</p>
    <p>Keep your shopping list and wishlist side by side. Group items by shop and filter by label at the same time. Save everyday favourites and tuck away photos of things you’d love to buy someday.</p>
    <p>Works offline. Free, with no ads or in-app purchases.</p>
    <p>Coming to the App Store.</p>${help}`],
  log:['My Little Log!','In the making',`
    <p>A little journal for the everyday things you’d like to remember.</p>
    <p>Keep a timeline, tuck entries into folders and revisit a day that made you smile.</p>
    <p>I’m still making this one.</p>${apps}`],
  support:['Support','My Little List!',`
    <p>Need a hand or have an idea? Write to me.</p>${contacts}
    <p>For a bug, please include your device model, iOS version and what happened. Keep backups, personal photos and private details out of your email.</p>
    <details><summary>How do I back up my lists?</summary><p>Open Settings, then General and Data &amp; Backup. Choose Export Backup, confirm, then choose Save to Files. Keep the file somewhere private. It can include photos and notes and has no password protection.</p></details>
    <details><summary>How do I move to another device?</summary><p>Export a fresh backup on the old device and transfer it securely to the new one. Save any lists already on your new device first. In Data &amp; Backup, choose Import Backup, select your file and confirm. This replaces the current lists.</p></details>
    <details><summary>Where did my completed items go?</summary><p>Turn on Show completed items in Shopping. Entries with a purchase time are cleared periodically once they are seven days old. I have no remote copy of your lists to restore.</p></details>
    <details><summary>How do I bring a wish back?</summary><p>Moving a wish to Shopping hides the original. While it’s still linked, move the shopping entry back to Wishlist. If the shopping entry is deleted or expires, go to Settings → General → Data &amp; Backup → Hidden wishes. You have 30 days to restore the wish before the app automatically deletes it and its photo copy. To delete several sooner, tap Select, choose the wishes and confirm deletion.</p></details>
    <p>${link('privacy','Read the Privacy Policy')}</p>`],
  privacy:['Privacy Policy','My Little List! · iOS',`
    <p>30 December 2026</p>
    <h2>Your lists stay with you</h2>
    <p>My Little List! helps you manage a shopping list and a wishlist without signing in. This policy covers the iOS release. The app works offline and has no developer account service, advertising, analytics SDK or tracking across apps or websites.</p>
    <h2>What the app uses</h2>
    <p>The app saves the names, notes, labels, prices, currencies, brands, product links and photos you enter. It also uses completion times, groups, templates, ordering and display preferences. Searches and filters help you find items on your device. We do not receive a copy of your lists or use them to build a profile.</p>
    <h2>Where information lives</h2>
    <p>Your lists and preferences are kept in local storage inside the app on this device. Some settings are also cached so the app can restore your view quickly. The app does not run a cloud sync service. Depending on your Apple settings, app data may be included in device backups or transfers.</p>
    <h2>Photos and permissions</h2>
    <p>Adding a photo is optional. The system picker lets you choose a file or a photo. If it offers Take Photo and you choose it, iOS may ask for camera access. The app does not scan your library or need access to all your photos. It makes a smaller JPEG copy on your device for the wish. You can replace or remove that copy without changing the original. You can change camera access in iOS Settings.</p>
    <h2>Backups and sharing</h2>
    <p>Export Backup creates a readable JSON file that can include your lists, notes, links, photos, templates and settings, including wishes hidden after a move. The app does not password-protect or encrypt this file. Share or save it only where you trust the recipient and storage provider. The app uses a temporary cache file and tries to remove it when the share sheet closes. Copies you save, send or sync remain with their destinations.</p>
    <h2>Restoring your lists</h2>
    <p>Import Backup reads the file you choose on this device. The app checks its format and asks for confirmation before replacing your current lists. It does not merge lists. Older backups can leave newer preferences or templates in place. Only import files you trust. Export your current lists first if you want to keep them.</p>
    <h2>Retention and deletion</h2>
    <p>You can edit or delete items in the app. Hiding completed items does not delete them. While the app runs, it periodically removes completed shopping entries with a recorded purchase time at least seven days old. This may happen later if the app is closed. Apart from the hidden wishes described below, other data stays until changed, deleted or replaced.</p>
    <p>Moving a wish to Shopping hides it. You can move it back while it’s linked. If you delete the shopping entry or the app removes it after it expires, the app keeps the hidden wish and its photo for 30 days from that removal. During this time you can restore the wish or delete one or more wishes early in Settings → General → Data &amp; Backup → Hidden wishes. At the first check on or after day 30, the app automatically deletes the hidden wish and its photo copy. If the app is closed, this happens when you next open it. Your original photo and separate backups are unaffected. For older unlinked wishes without a start date, the 30 days begin when you first open the updated app or import them. Restoring a backup with a recorded start date does not restart the 30 days. To clear all local app data, use Delete App in iOS Settings instead of Offload App. Delete separate backups and shared copies wherever you saved them. Restoring a backup can bring back deleted information.</p>
    <h2>Links and other services</h2>
    <p>The app does not sell your information or send your lists to ad networks. Opening a product link takes you to another app or website, which may receive the URL, your IP address and other connection details. Files, cloud providers, email apps and other destinations you choose handle information under their own policies. Apple separately manages App Store services and any device diagnostics you choose to share.</p>
    <h2>Support and your choices</h2>
    <p>You may use the app without photos, product links or exports. If you contact the developer, you decide what to send. Your email address and message are used to reply and resolve your request, and are kept only as long as needed for that purpose or as required by law. You can ask about or request deletion of support messages. We cannot remotely read, recover or erase your local lists. Please do not send a backup or personal photos with a support request.</p>
    <h2>Policy changes</h2><p>We will update this policy here and in Settings if the app’s practices change and revise the date shown here. We will provide additional notice or request permission when required.</p>
    <h2>Contact the developer</h2><p>For privacy questions or to request deletion of a support message, contact the developer of My Little List!</p>${contacts}<p>${link('support','Support &amp; feedback')}</p>`]
};
export function markup(id){
  const [name, label, html] = pages[id];
  return '<p class="overline">'+label+'</p><h1 id="page-title">'+name+'</h1>'+html;
}
