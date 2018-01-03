/**
 * DOM helper for entity.js
 *
 */
(function ($) {
	"use strict";

	// insert entity metadata into the DOM
	$.insertEntityMetadata = function (metadata, hideTechnicalInfo) {
		var i, j, content, url, attributes, element, items;
		//var default_content = $('<span/>')
		//	.css('color', 'red')
		//	.text('metadata not available');  // why doesn't this work?
		var default_content = '<span style="color: red;">metadata not available</span>';
		var entity = new SAMLEntity(metadata);

		// these are used repeatedly in what follows
		var displayName = entity.getDefaultDisplayName();
		var entityID = entity.getEntityID();

		// a link to more or less technical information
		$('#technical-info-link').text("technical info");
		$('#technical-info-link').prepend(
			(hideTechnicalInfo ? 'more ' : 'less ')
		);
		// initialize the query string on the technical info link
		var encodedID = encodeURIComponent(entityID);
		var search = '?entityID=' + encodedID;
		search += '&technical=' + (hideTechnicalInfo ? 'true' : 'false');
		$('#technical-info-link').each(function () {
			this.search = search;
		});

		// an onclick handler for the technical info link
		$('#technical-info-link').unbind('click');
		$('#technical-info-link').bind('click', function () {
			// see: https://issues.incommon.org/jira/browse/MDDRIVEN-65
			if (/\/entity\.html$/.test(window.location.pathname)) { return true; }

			// manipulate the DOM without reloading the page
			if ($('#technical-info-link').text() == "more technical info") {
				$('#technical-info-link').text("less technical info");
				var search = '?entityID=' + encodedID + '&technical=false';
				this.search = search;

				// set the 'technical' cookie
				$.cookie('technical', 'true');

				// (workaround for SPs who don't have a DisplayName)
				if ($('#displayname-content').text() != entityID) {
					$('#entity-id-row').show();
				}
				if (entity.getEntityAttributes() != null) {
					$('#entity-attributes-row').show();
				}
				if (entity.isIdP()) {
					$('#errorURL-row').show();
				}
				if (entity.isSP()) {
					$('#requested-attributes-row').show();
				}
			} else {
				$('#technical-info-link').text("more technical info");
				var search = '?entityID=' + encodedID + '&technical=true';
				this.search = search;

				// set the 'technical' cookie
				$.cookie('technical', 'false');

				$('#entity-id-row').hide();
				$('#entity-attributes-row').hide();
				$('#errorURL-row').hide();
				$('#requested-attributes-row').hide();
			}

			// prevent the browser from following the link
			return false;
		});

		// display entity Logo
		var imageElement, imageURL, imageHeight;
		var logo = entity.getLogo();
		if (logo == null || logo.value == null || logo.value == "") {
			var default_image_url = "../images/DefaultImage.jpg";
			imageURL = default_image_url;  // 1100x900 px
			imageHeight = 900;
		} else {
			imageURL = logo.value;
			imageHeight = logo.height;
		}
		if (imageHeight > 150) {
			imageElement = $('<img/>', {
				'src': imageURL,
				'alt': 'A logo for ' + displayName + ' is not available',
				'height': '150'
			});
		} else {
			imageElement = $('<img/>').attr('src', imageURL);
		}
		$('#MDUI-Logo').html(imageElement);

		// display entity DisplayName and entityID
		var heading;
		if (entity.isSP()) {
			heading = 'Service Provider';
		} else if (entity.isIdP()) {
			heading = 'Identity Provider';
		} else {
			// this should never happen but...
			heading = 'Entity';
		}
		$('#displayname-heading').text(heading);
		$('#MDUI-DisplayName').text(displayName);
		$('#entity-id').text(entityID);

		// add entity attributes to the container (if any)
		$('#entity-attributes').empty();
		attributes = entity.getEntityAttributes();
		if (attributes == null) {
			$('#entity-attributes-row').hide();
		} else {
			for (i = 0; i < attributes.length; i += 1) {
				element = $('<div/>').append(attributes[i].Name);
				if (attributes[i].AttributeValues != null && attributes[i].AttributeValues.length > 0) {
					element.append(': [' + attributes[i].AttributeValues.join(', ') + ']');
				}
				element.addClass('entity-attribute');
				element.appendTo('#entity-attributes');
			}
		}

		// display entity Description
		var description = entity.getDescription();
		if (description == null || description == "") {
			// no penalty for omitting MDUI Description from IdP metadata
			if (entity.isIdP()) {
				$('#description-row').hide();
			} else {
				$('#MDUI-Description').html(
					$('<div/>', {
						'html': default_content
					})
				);
			}
		} else {
			$('#MDUI-Description').html(
				$('<div/>', {
					'text': description,
					'id': 'description'
				})
			);
		}

		// insert a link into the given element(s)
		var insertLink = function (url, selector) {
			if (url == null || url == "") {
				$(selector).html(
					$('<div/>', {
						html: default_content
					})
				);
			} else {
				content = $('<a/>').attr('href', url).text(url);
				$(selector).html(
					$('<div/>', {
						html: content
					})
				);
			}
		}

		// display link to more information
		insertLink(entity.getInformationURL(), '#MDUI-InformationURL');

		// only IdPs have errorURLs in metadata
		if (entity.isIdP()) {
			insertLink(entity.getErrorURL(), '#errorURL');
		} else {
			// only IdPs have errorURLs in metadata
			$('#errorURL-row').hide();
		}

		// display link to a Privacy Statement
		insertLink(entity.getPrivacyStatementURL(), '#MDUI-PrivacyStatementURL');

		// only SPs have Requested Attributes in metadata
		if (entity.isSP()) {

			// pre-process requested attributes
			items = [];
			var num_items = 0;
			attributes = entity.getRequestedAttributes();
			if (attributes != null) {
				var attrname_format_saml2 = "urn:oasis:names:tc:SAML:2.0:attrname-format:uri";
				var attrname_format_saml1 = "urn:mace:shibboleth:1.0:attributeNamespace:uri";
				for (i = 0; i < attributes.length; i += 1) {
					var friendlyName = attributes[i].FriendlyName;
					if (!(items[friendlyName] instanceof Object)) {
						items[friendlyName] = {};
						// assumes attribute values are independent of profile
						items[friendlyName].values = attributes[i].AttributeValues;
						items[friendlyName].profiles = [];
						num_items += 1;
					}
					var nameFormat = attributes[i].NameFormat;
					if (nameFormat == attrname_format_saml2) {
						items[friendlyName].profiles.push('SAML2');
					} else if (nameFormat == attrname_format_saml1) {
						items[friendlyName].profiles.push('SAML1');
					} else {
						items[friendlyName].profiles.push('Other');
					}
				}
			}

			// add requested attributes to the container (if any)
			if (num_items == 0) {
				$('#requested-attributes').html(
					$('<div/>', {
						html: default_content
					})
				);
			} else {
				$('#requested-attributes').empty();
				for (var name in items) {
					element = $('<div/>').append(name);
					if (items[name].values != null && items[name].values.length > 0) {
						element.append(': [' + items[name].values.join(', ') + ']');
					}
					element.append(' (' + items[name].profiles.join(', ') + ')');
					element.appendTo('#requested-attributes');
				}
			}
		} else {
			// only SPs have requested attributes in metadata
			$('#requested-attributes-row').hide();
		}

		// display contact information
		items = entity.getContactEmailAddresses();
		var contactTypes = ['technical', 'administrative', 'support'];
		for (i = 0; i < contactTypes.length; i += 1) {
			var contactsContainer = contactTypes[i] + "-contacts";
			
			// add contacts to the container (if any)
			if (items[contactTypes[i]] instanceof Object && items[contactTypes[i]].length > 0) {
				// trailing s's accumulate in entity dialogs
				//if (items[contactTypes[i]].length > 1) {
				//	$('#' + contactsContainer + '-heading').append('s');
				//}
				$('#' + contactsContainer).html(
					$('<div/>', {
						text: items[contactTypes[i]].join(', ')
					})
				);
			} else {
				$('#' + contactsContainer).html(
					$('<div/>', {
						html: default_content
					})
				);
			}
		}

		// notice to site administrators (TEMPORARY)
		$('#site-admin-notice').empty();
		$('#site-admin-notice').append('<strong>Site Administrators:</strong> ');
		$('#site-admin-notice').append('Visit the wiki for documentation regarding ');
		var entity_role = "";
		if (entity.isSP()) {
			url = 'https://spaces.internet2.edu/x/-5WAAQ';
			entity_role = "SP";
		} else if (entity.isIdP()) {
			url = 'https://spaces.internet2.edu/x/-ZWAAQ';
			entity_role = "IdP";
		} else {
			// url = ?
		}
		$('<a/>')
			.attr('href', url)
			.html('MDUI elements')
			.appendTo('#site-admin-notice');
		if (entity.isSP()) {
			$('#site-admin-notice').append(', ');
			url = 'https://spaces.internet2.edu/x/8YGKAQ';
			$('<a/>')
				.attr('href', url)
				.html('requested attributes')
				.appendTo('#site-admin-notice');
			$('#site-admin-notice').append(',');
		}
		$('#site-admin-notice').append(' and ');
			url = 'https://spaces.internet2.edu/x/BomKAQ';
		$('<a/>')
			.attr('href', url)
			.html('contacts')
			.appendTo('#site-admin-notice');
		$('#site-admin-notice').append(' in ' + entity_role + ' metadata.');

		// display entity role (in the footer)
		if (entity.isSP()) {
			content = 'registered service';
		} else if (entity.isIdP()) {
			content = 'Identity Provider';
		} else {
			content = 'entity';
		}
		$('#entity-role').text(content);

		var orgDisplayName, orgName;

		// display an org link (in the footer)
		orgDisplayName = entity.getOrganizationDisplayName();
		if (orgDisplayName != null && orgDisplayName != "") {
			orgName = entity.getOrganizationName();
			if (orgName != null && orgName != "") {
				$('#org-link-container').html(
					$('<a/>').attr({
						'href': entity.getOrgInfoURL(),
						'class': 'org_link'
					}).text(orgDisplayName)
				);
			}
		}

		// initially hide technical info if necessary
		if (hideTechnicalInfo) {
			$('#entity-id-row').hide();
			$('#entity-attributes-row').hide();
			$('#errorURL-row').hide();
			$('#requested-attributes-row').hide();
		}
	};

}(jQuery));
